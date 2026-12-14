import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { MAX_DIRECTOR_ACCOUNTS, STAFF_ROLES } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge, { formatStatusText } from "@/components/ui/Badge";
import DataTable, { Column } from "@/components/ui/DataTable";
import { formatDate } from "@/lib/format";
import SuspendRequestButton from "./SuspendRequestButton";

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

  const columns: Column<typeof staff[0]>[] = [
    {
      key: "name",
      label: "Name",
      type: "name",
    },
    {
      key: "email",
      label: "Email",
      type: "email",
    },
    {
      key: "role",
      label: "Role",
      type: "status",
      width: "120px",
      render: (value) => {
        const variant = value === "DIRECTOR" ? "danger" : value === "SYSTEM_IT" ? "warning" : "info";
        return <Badge variant={variant}>{formatStatusText(value)}</Badge>;
      },
    },
    {
      key: "status",
      label: "Status",
      type: "status",
      width: "120px",
      render: (value) => {
        const variant = value === "ACTIVE" ? "success" : "danger";
        return <Badge variant={variant}>{formatStatusText(value)}</Badge>;
      },
    },
    {
      key: "lastAccessReviewAt",
      label: "Last Review",
      type: "date",
      render: (value) => (
        <span className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
          {value ? formatDate(value) : "Never"}
        </span>
      ),
    },
    {
      key: "id",
      label: "Actions",
      type: "actions",
      align: "right",
      render: (value, row) => {
        if (row.role === "DIRECTOR") {
          return <span className="text-xs text-gray-400">-</span>;
        }
        return <SuspendRequestButton userId={value} userName={row.name} currentStatus={row.status} />;
      },
    },
  ];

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

      <DataTable
        columns={columns}
        data={staff}
        keyField="id"
        emptyMessage="No staff accounts found."
      />
    </div>
  );
}
