import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Button, { getButtonClasses } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import DataTable, { Column } from "@/components/ui/DataTable";
import { formatDate, formatStudentNumber } from "@/lib/format";
import { ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Students - Principal" };

interface Props {
  searchParams: { q?: string; page?: string };
}

export default async function PrincipalStudentsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view")) redirect("/dashboard");

  const q = searchParams.q?.trim() ?? "";
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 25;
  const skip = (page - 1) * take;

  const where = {
    role: "STUDENT" as const,
    ...(q ? {
      OR: [
        { name: { contains: q, mode: "insensitive" as const } },
        { studentNumber: { contains: q, mode: "insensitive" as const } },
      ],
    } : {}),
  };

  const [students, total] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: {
        enrolments: {
          select: { status: true, course: { select: { title: true } } },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    db.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / take);

  // Define columns for DataTable
  const columns: Column<typeof students[0]>[] = [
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
      render: (value) => (
        <Link
          href={`/principal/students/${value}`}
          className={getButtonClasses("secondary", "medium", "no-underline")}
        >
          <span>View</span>
          <ChevronRight className="w-4 h-4 flex-shrink-0" />
        </Link>
      ),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Students"
        count={total}
        action={
          <Link
            href="/principal/students/new"
            className={getButtonClasses("primary", "medium", "no-underline")}
          >
            + New Student
          </Link>
        }
      />

      <form method="GET" className="flex gap-3 items-end">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search name or student number..."
          className="h-11 min-h-[44px] px-4 rounded-control border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary max-w-xs"
        />
        <Button type="submit" variant="secondary" size="medium">Search</Button>
        {q && (
          <Link href="/principal/students" className={getButtonClasses("ghost", "medium", "no-underline")}>
            Clear
          </Link>
        )}
      </form>

      <DataTable
        columns={columns}
        data={students}
        keyField="id"
        emptyMessage="No students found."
        hover={true}
        responsive={true}
      />

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 bg-white rounded-card border border-border p-4">
          <p className="text-xs text-gray-400">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/principal/students?q=${q}&page=${page - 1}`}
                className={getButtonClasses("ghost", "small", "no-underline")}
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`/principal/students?q=${q}&page=${page + 1}`}
                className={getButtonClasses("primary", "small", "no-underline")}
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
