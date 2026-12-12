"use client";

import Link from "next/link";
import DataTable, { Column } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { getButtonClasses } from "@/components/ui/Button";
import { formatStudentNumber } from "@/lib/format";
import { ChevronRight } from "lucide-react";

type Student = {
  id: string;
  studentNumber: string | null;
  name: string;
  email: string | null;
  status: string;
  enrolments: Array<{
    status: string;
    course: {
      title: string;
    };
  }>;
};

interface StudentsTableProps {
  students: Student[];
}

export default function StudentsTable({ students }: StudentsTableProps) {
  const columns: Column<Student>[] = [
    {
      key: "studentNumber",
      label: "Student #",
      type: "id",
      render: (value, row) => (
        <Link
          href={`/principal/students/${row.id}`}
          className="text-primary hover:underline no-underline font-mono text-xs font-semibold whitespace-nowrap"
        >
          {formatStudentNumber(value)}
        </Link>
      ),
    },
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
      key: "status",
      label: "Status",
      type: "status",
      render: (value) => <StatusBadge status={value} />,
    },
    {
      key: "enrolments",
      label: "Enrolment",
      type: "text",
      render: (value) => (
        <span className="block max-w-[280px] truncate" title={value?.[0]?.course?.title || undefined}>
          {value?.[0]?.course?.title ?? "None"}
        </span>
      ),
    },
    {
      key: "id",
      label: "Actions",
      type: "actions",
      align: "right",
      width: "140px",
      render: (value) => (
        <Link
          href={`/principal/students/${value}`}
          className={getButtonClasses({ variant: "secondary", size: "medium", className: "no-underline" })}
        >
          <span>View</span>
          <ChevronRight className="w-4 h-4 flex-shrink-0" />
        </Link>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={students}
      keyField="id"
      emptyMessage="No students found."
      hover={true}
      responsive={true}
    />
  );
}
