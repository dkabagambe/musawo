import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { MAX_DIRECTOR_ACCOUNTS, STAFF_ROLES } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import StaffTable from "./StaffTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Staff Accounts - Director" };

export default async function DirectorStaffPage() {
  const session = await auth();
  if (!session?.user || can(session.user.role, "staff.create.approve") === false) redirect("/login");

  const staff = await db.user.findMany({
    where: { role: { in: STAFF_ROLES } },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true, name: true, email: true, phone: true,
      role: true, status: true,
      createdAt: true, lastAccessReviewAt: true,
    },
  });

  const directorCount = staff.filter((s) => s.role === "DIRECTOR").length;

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Staff Accounts" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Staff Accounts"
        subtitle="Manage staff access and permissions"
        count={staff.length}
        countLabel={`${staff.length} ${staff.length === 1 ? "account" : "accounts"}`}
        action={
          <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-full whitespace-nowrap flex-shrink-0">
            Director slots {directorCount}/{MAX_DIRECTOR_ACCOUNTS}
          </div>
        }
      />

      <StaffTable staff={staff} />
    </div>
  );
}
