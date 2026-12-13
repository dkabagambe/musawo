import { auth } from "@/lib/auth/server";
import { can, canManageAccountRecoveryTarget } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getAllSettings } from "@/lib/settings";
import { redirect } from "next/navigation";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";
import InviteActions from "@/components/ui/InviteActions";
import StudentInviteActions from "./StudentInviteActions";

export const dynamic = "force-dynamic";

export const metadata = { title: "Student Invitations - Admin" };

export default async function PendingInvitesPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "invites.resend"))
    redirect("/403");
  
  // Get pending students (created but not yet activated)
  const pendingStudents = await db.user.findMany({
    where: {
      role: "STUDENT",
      status: { in: ["PENDING_ACCEPTANCE"] },
    },
    include: {
      enrolments: {
        take: 1,
        include: {
          course: { select: { title: true, courseCode: true } },
          intake: { select: { label: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const [staffInvites, settings] = await Promise.all([
    db.staffInvite.findMany({
      where: { acceptedAt: null, userId: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        expiresAt: true,
      },
      take: 100,
    }),
    getAllSettings(),
  ]);
  
  const visibleInvites = staffInvites.filter((invite) =>
    canManageAccountRecoveryTarget(invite.role),
  );
  
  const labels = Object.fromEntries(
    Object.entries(settings)
      .filter(([key]) => key.startsWith("role.label."))
      .map(([key, value]) => [key.slice("role.label.".length), value]),
  );

  const studentColumns = [
    { key: "name", label: "Name", width: "180px" },
    { key: "email", label: "Email", width: "220px" },
    { key: "studentNumber", label: "Registration No.", width: "140px" },
    { key: "course", label: "Course", width: "180px" },
    { key: "status", label: "Status", width: "140px" },
    { key: "created", label: "Created", width: "140px" },
    { key: "actions", label: "Actions", align: "right" as const },
  ];

  const studentData = pendingStudents.map((student) => {
    const daysSince = Math.floor(
      (Date.now() - new Date(student.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    return {
      name: student.name,
      email: (
        <span className="truncate block max-w-[220px]" title={student.email ?? undefined}>
          {student.email}
        </span>
      ),
      studentNumber: (
        <span className="font-mono text-xs whitespace-nowrap">
          {student.studentNumber || "Pending"}
        </span>
      ),
      course: (
        <span className="text-xs">
          {student.enrolments[0]?.course.title ?? "N/A"}
        </span>
      ),
      status: (
        <Badge
          variant={student.status === "PENDING_ACCEPTANCE" ? "warning" : "success"}
          className="text-xs"
        >
          {student.status}
        </Badge>
      ),
      created: (
        <div className="text-xs">
          <div>{formatDate(student.createdAt)}</div>
          <div className="text-gray-400">{daysSince} days ago</div>
        </div>
      ),
      actions: <StudentInviteActions studentId={student.id} />,
    };
  });

  const staffColumns = [
    { key: "email", label: "Email", width: "260px" },
    { key: "role", label: "Role", width: "160px" },
    { key: "sent", label: "Sent", width: "140px" },
    { key: "expires", label: "Expires", width: "140px" },
    { key: "actions", label: "Actions", align: "right" as const },
  ];

  const staffData = visibleInvites.map((invite) => ({
    email: (
      <span className="truncate block max-w-[260px]" title={invite.email ?? undefined}>
        {invite.email}
      </span>
    ),
    role: labels[invite.role] ?? invite.role,
    sent: formatDate(invite.createdAt),
    expires: formatDate(invite.expiresAt),
    actions: <InviteActions inviteId={invite.id} />,
  }));

  return (
    <Container>
      <PageHeader
        title="Invitations"
        subtitle="Manage student and staff invitations"
      />
      
      {/* Student Invitations */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold">Student Invitations</h2>
          <Badge variant="info">{pendingStudents.length} pending</Badge>
        </div>
        
        {pendingStudents.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">No pending student invitations.</p>
        ) : (
          <DataTable columns={studentColumns} data={studentData} />
        )}
      </Card>

      {/* Staff Invitations */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold">Staff Invitations</h2>
          <Badge variant="info">{visibleInvites.length} pending</Badge>
        </div>
        
        {visibleInvites.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">No pending staff invites.</p>
        ) : (
          <DataTable columns={staffColumns} data={staffData} />
        )}
      </Card>
    </Container>
  );
}
