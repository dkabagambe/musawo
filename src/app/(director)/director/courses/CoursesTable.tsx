"use client";

import Link from "next/link";
import DataTable, { Column } from "@/components/ui/DataTable";
import Badge, { formatStatusText } from "@/components/ui/Badge";

type Course = {
  id: string;
  courseCode: string | null;
  title: string;
  status: string;
  tutor: { id: string; name: string } | null;
  _count: {
    enrolments: number;
    certificates: number;
  };
};

interface CoursesTableProps {
  courses: Course[];
  pendingByCourse: Record<string, string[]>;
}

export default function CoursesTable({ courses, pendingByCourse }: CoursesTableProps) {
  const columns: Column<Course>[] = [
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
          href={`/director/courses/${row.id}`}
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
      key: "_count",
      label: "Certificates",
      type: "text",
      width: "110px",
      align: "right",
      render: (value) => (
        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap tabular-nums">
          {value?.certificates || 0}
        </span>
      ),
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
      label: "Pending Change",
      type: "text",
      width: "140px",
      render: (value, row) => {
        const pending = pendingByCourse[value] ?? [];
        return pending.length > 0 ? (
          <Link
            href={`/director/approvals/${pending[0]}`}
            className="text-xs text-amber-600 hover:underline no-underline whitespace-nowrap"
          >
            Review
          </Link>
        ) : (
          <span className="text-xs text-gray-400">None</span>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={courses}
      keyField="id"
      emptyMessage="No courses found."
    />
  );
}
