"use client";

import Link from "next/link";
import DataTable, { Column } from "@/components/ui/DataTable";
import Badge, { formatStatusText } from "@/components/ui/Badge";

type Programme = {
  id: string;
  courseCode: string | null;
  title: string;
  status: string;
  tutor: { name: string } | null;
  _count: {
    enrolments: number;
    blocks: number;
  };
  intakes: Array<{
    label: string;
    isOpen: boolean;
  }>;
  intakeLabel: string | null;
};

interface ProgrammesTableProps {
  programmes: Programme[];
  pendingByCourse: Record<string, Array<{ id: string; status: string }>>;
}

export default function ProgrammesTable({ programmes, pendingByCourse }: ProgrammesTableProps) {
  const columns: Column<Programme>[] = [
    {
      key: "courseCode",
      label: "Code",
      type: "text",
      width: "90px",
      render: (value) => (
        <span className="font-mono text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
          {value || "-"}
        </span>
      ),
    },
    {
      key: "title",
      label: "Title",
      type: "name",
      render: (value, row) => (
        <Link
          href={`/director/programmes/${row.id}`}
          className="font-semibold text-primary hover:underline no-underline"
        >
          {value}
        </Link>
      ),
    },
    {
      key: "tutor",
      label: "Lead Instructor",
      type: "text",
      render: (value) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {value?.name || "-"}
        </span>
      ),
    },
    {
      key: "_count",
      label: "Enrolments",
      type: "text",
      width: "110px",
      align: "right",
      render: (value) => (
        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap tabular-nums">
          {value?.enrolments || 0}
        </span>
      ),
    },
    {
      key: "intakes",
      label: "Intake",
      type: "text",
      width: "140px",
      render: (value, row) => {
        const intake = value?.[0];
        const label = intake?.label || row.intakeLabel || "-";
        return (
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {label}
            {intake?.isOpen && (
              <span className="ml-1 text-green-600 font-semibold">Open</span>
            )}
          </span>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      type: "status",
      width: "120px",
      render: (value) => {
        const variant = value === "PUBLISHED" ? "success" : value === "DRAFT" ? "warning" : "danger";
        return <Badge variant={variant}>{formatStatusText(value)}</Badge>;
      },
    },
    {
      key: "id",
      label: "Changes",
      type: "text",
      width: "120px",
      render: (value) => {
        const pending = pendingByCourse[value] ?? [];
        return pending.length > 0 ? (
          <div className="flex flex-col gap-1">
            {pending.map((p) => (
              <Link
                key={p.id}
                href={`/director/approvals/${p.id}`}
                className="text-xs text-amber-600 hover:underline no-underline whitespace-nowrap"
              >
                {p.status === "IN_REVIEW" ? "In review" : "Pending"}
              </Link>
            ))}
          </div>
        ) : (
          <span className="text-xs text-gray-400">None</span>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={programmes}
      keyField="id"
      emptyMessage="No programmes found."
    />
  );
}
