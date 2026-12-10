"use client";

import Link from "next/link";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import { getButtonClasses } from "@/components/ui/Button";

type Course = {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: string;
  contentNote: string | null;
  tutor: {
    name: string;
  };
  _count: {
    blocks: number;
    enrolments: number;
  };
};

interface CoursesTableProps {
  courses: Course[];
}

export default function CoursesTable({ courses }: CoursesTableProps) {
  const columns = [
    { key: "title", label: "Title", width: "300px" },
    { key: "instructor", label: "Instructor", width: "180px" },
    { key: "category", label: "Category", width: "140px" },
    { key: "status", label: "Status", width: "120px" },
    { key: "blocks", label: "Blocks", width: "100px", align: "center" as const },
    { key: "enrolled", label: "Enrolled", width: "100px", align: "center" as const },
    { key: "note", label: "Note", width: "160px" },
    { key: "actions", label: "Actions", align: "right" as const },
  ];

  const data = courses.map((c) => ({
    title: (
      <div>
        <div className="font-semibold text-gray-900">{c.title}</div>
        <p className="text-xs text-gray-400 mt-0.5 font-mono">/{c.slug}</p>
      </div>
    ),
    instructor: c.tutor.name,
    category: (
      <Badge variant={c.category === "PROFESSIONAL" ? "info" : "neutral"} className="text-xs">
        {c.category}
      </Badge>
    ),
    status: (
      <Badge variant={c.status === "PUBLISHED" ? "success" : c.status === "DRAFT" ? "warning" : "neutral"} className="text-xs">
        {c.status}
      </Badge>
    ),
    blocks: c._count.blocks,
    enrolled: c._count.enrolments,
    note: (
      <span className="text-xs text-gray-500 truncate block max-w-[160px]" title={c.contentNote ?? "-"}>
        {c.contentNote ?? "-"}
      </span>
    ),
    actions: (
      <Link
        href={`/principal/courses/${c.id}`}
        className={getButtonClasses({ variant: "primary", size: "small", className: "no-underline" })}
      >
        <span>View</span>
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </Link>
    ),
  }));

  return (
    <DataTable
      columns={columns}
      data={data}
      keyField="id"
      emptyMessage="No courses found."
      hover={true}
      responsive={true}
    />
  );
}
