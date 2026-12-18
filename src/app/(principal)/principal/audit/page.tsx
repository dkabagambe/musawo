import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
export const dynamic = "force-dynamic";

export const metadata = { title: "Audit Log - Principal" };

// Human-readable action labels
const ACTION_LABELS: Record<string, string> = {
  LOGIN: "Logged in",
  LOGOUT: "Logged out",
  CREATE: "Created",
  UPDATE: "Updated",
  DELETE: "Deleted",
  APPROVAL_APPROVED: "Approved",
  APPROVAL_REJECTED: "Rejected",
  APPROVAL_APPLIED: "Applied approval changes",
  PAYMENT_CONFIRMED: "Confirmed payment",
  PAYMENT_CANCELLED: "Cancelled payment",
  OPERATIONAL_NOTICE_SENT: "Sent notification",
  STAFF_ASSIGNED: "Assigned staff member",
  STAFF_REMOVED: "Removed staff member",
  ENROLLMENT_CREATED: "Enrolled student",
  ENROLLMENT_CANCELLED: "Cancelled enrollment",
  ATTENDANCE_MARKED: "Marked attendance",
  GRADE_SUBMITTED: "Submitted grade",
  CERTIFICATE_ISSUED: "Issued certificate",
};

// Human-readable entity labels
const ENTITY_LABELS: Record<string, string> = {
  User: "User account",
  Announcement: "Announcement",
  Notification: "Notification",
  ApprovalRequest: "Approval request",
  PAYMENT: "Payment",
  Course: "Course",
  Class: "Class",
  Enrollment: "Student enrollment",
  Attendance: "Attendance record",
  Grade: "Grade",
  Certificate: "Certificate",
  Programme: "Academic programme",
  Exam: "Examination",
};

function getReadableAction(action: string): string {
  return ACTION_LABELS[action] || action.replace(/_/g, " ").toLowerCase();
}

function getReadableEntity(entityType: string): string {
  return ENTITY_LABELS[entityType] || entityType;
}

function getReadableDetails(action: string, entityType: string, metadata: unknown): string {
  if (!metadata || typeof metadata !== "object") return "-";
  
  const data = metadata as Record<string, unknown>;
  
  // Login events
  if (action === "LOGIN") {
    return `Role: ${String(data.role || "").replace(/_/g, " ")}`;
  }
  
  // Approval events
  if (action === "APPROVAL_APPROVED" || action === "APPROVAL_REJECTED") {
    const type = String(data.type || "").replace(/_/g, " ").toLowerCase();
    const note = data.note ? ` - "${data.note}"` : "";
    return `${type}${note}`;
  }
  
  // Payment events
  if (action === "PAYMENT_CONFIRMED") {
    const student = data.studentName || "Unknown student";
    const amount = data.amount ? `UGX ${Number(data.amount).toLocaleString()}` : "";
    const course = data.course || "";
    return `${student}: ${amount} for ${course}`;
  }
  
  // Announcement/Notification
  if (entityType === "Announcement" && action === "CREATE") {
    const recipients = data.recipientCount ? `${data.recipientCount} recipients` : "";
    const siteWide = data.siteWide ? "Site-wide announcement" : "Targeted announcement";
    return `${siteWide}${recipients ? ` - ${recipients}` : ""}`;
  }
  
  if (action === "OPERATIONAL_NOTICE_SENT") {
    const subject = data.subject || "";
    const recipient = data.recipientName || "";
    return subject && recipient ? `"${subject}" to ${recipient}` : subject || "-";
  }
  
  // Staff/Instructor changes
  if (action === "UPDATE" && entityType === "User") {
    const changes = data.changesApplied as string[] | undefined;
    const coursesAdded = data.coursesAdded as number | undefined;
    const coursesRemoved = data.coursesRemoved as number | undefined;
    
    const parts: string[] = [];
    if (coursesAdded) parts.push(`Added ${coursesAdded} course${coursesAdded > 1 ? "s" : ""}`);
    if (coursesRemoved) parts.push(`Removed ${coursesRemoved} course${coursesRemoved > 1 ? "s" : ""}`);
    if (changes?.length) parts.push(changes.join(", "));
    
    return parts.length > 0 ? parts.join(" • ") : "Account updated";
  }
  
  // Approval request creation
  if (action === "CREATE" && entityType === "ApprovalRequest") {
    const type = String(data.type || "").replace(/_/g, " ").toLowerCase();
    const instructorName = data.instructorName || data.staffName;
    const changes = data.changes as string[] | undefined;
    
    if (instructorName && changes) {
      return `${instructorName} - ${changes.join(", ")}`;
    }
    return type || "-";
  }
  
  // Generic fallback
  const keys = Object.keys(data).filter(k => !k.includes("Id") && k !== "identifier");
  if (keys.length > 0) {
    const firstKey = keys[0];
    const value = data[firstKey];
    if (typeof value === "string" || typeof value === "number") {
      return String(value);
    }
  }
  
  return "-";
}

interface Props {
  searchParams: { page?: string; action?: string };
}

export default async function PrincipalAuditPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "audit.view")) redirect("/403");

  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 30;
  const skip = (page - 1) * take;
  const actionFilter = searchParams.action ?? "";

  const where: Record<string, unknown> = {};
  // Action is an enum, so we search in actor name instead, or by exact action match
  if (actionFilter) {
    // Try to match as an exact action enum value (uppercase)
    const upperFilter = actionFilter.toUpperCase().replace(/\s+/g, "_");
    const isExactAction = Object.keys(ACTION_LABELS).some(k => k === upperFilter);
    
    if (isExactAction) {
      where.action = upperFilter as never;
    } else {
      // Search by actor name instead
      where.actor = {
        name: { contains: actionFilter, mode: "insensitive" as never },
      };
    }
  }

  const [entries, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: {
        actor: { select: { name: true, role: true } },
      },
    }),
    db.auditLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / take);

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/principal" },
          { label: "Audit Logs" },
        ]}
        className="mb-4"
      />
      
      <PageHeader
        title="Audit Logs"
        subtitle="System activity log"
        count={total}
        countLabel={`${total.toLocaleString()} entries`}
      />

      <form method="GET" className="flex gap-3 mb-6 flex-wrap">
        <input
          name="action"
          type="search"
          defaultValue={actionFilter}
          placeholder="Search by person name or exact action (e.g. LOGIN, APPROVAL_APPROVED)..."
          className="h-11 min-h-[44px] px-4 rounded-control border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary flex-1 max-w-md"
        />
        <button type="submit" className="btn-primary">Search</button>
        {actionFilter && <a href="/principal/audit" className="btn-ghost no-underline">Clear</a>}
      </form>

      <div className="card overflow-x-auto">
        {entries.length === 0 ? (
          <p className="text-gray-400 dark:text-gray-500 py-12 text-center">No audit entries found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide border-b border-border">
                <th className="pb-3 font-semibold pr-4">Time</th>
                <th className="pb-3 font-semibold pr-4">Who</th>
                <th className="pb-3 font-semibold pr-4">What They Did</th>
                <th className="pb-3 font-semibold pr-4">What Changed</th>
                <th className="pb-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {entries.map((e) => (
                <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3 pr-4 text-gray-500 dark:text-gray-400 whitespace-nowrap text-xs">
                    {new Date(e.createdAt).toLocaleString("en-UG", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{e.actor?.name ?? "System"}</p>
                    {e.actor?.role && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {e.actor.role.replace(/_/g, " ").replace(/SYSTEM IT/g, "IT Admin")}
                      </p>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-gray-900 dark:text-gray-100 text-sm">
                    {getReadableAction(e.action)}
                  </td>
                  <td className="py-3 pr-4 text-gray-700 dark:text-gray-300 text-sm">
                    {getReadableEntity(e.entityType)}
                  </td>
                  <td className="py-3 text-gray-600 dark:text-gray-400 text-sm max-w-md">
                    <div className="line-clamp-2">
                      {getReadableDetails(e.action, e.entityType, e.metadata)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border px-6">
            <p className="text-sm text-gray-500 dark:text-gray-400">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              {page > 1 && (
                <a href={`/principal/audit?page=${page - 1}&action=${actionFilter}`} className="btn-secondary no-underline">Previous</a>
              )}
              {page < totalPages && (
                <a href={`/principal/audit?page=${page + 1}&action=${actionFilter}`} className="btn-primary no-underline">Next</a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
