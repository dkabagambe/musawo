"use client";

import DataTable, { Column } from "@/components/ui/DataTable";
import Badge, { formatStatusText } from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";
import SuspendRequestButton from "./SuspendRequestButton";

type StaffMember = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string;
  status: string;
  createdAt: Date;
  lastAccessReviewAt: Date | null;
};

interface StaffTableProps {
  staff: StaffMember[];
}

export default function StaffTable({ staff }: StaffTableProps) {
  const columns: Column<StaffMember>[] = [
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
    <DataTable
      columns={columns}
      data={staff}
      keyField="id"
      emptyMessage="No staff accounts found."
    />
  );
}
