import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Button, { getButtonClasses } from "@/components/ui/Button";
import StudentsTable from "./StudentsTable";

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

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "People", href: "/principal" },
          { label: "Students" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Students"
        subtitle="Manage student records and enrolments"
        count={total}
        countLabel={`${total} ${total === 1 ? "student" : "students"}`}
        action={
          <Link
            href="/principal/students/new"
            className={getButtonClasses({ variant: "primary", size: "medium", className: "no-underline" })}
          >
            + New Student
          </Link>
        }
      />

      <form method="GET" className="flex gap-3 items-end mb-6 flex-wrap">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search name or student number..."
          className="h-11 min-h-[44px] px-4 rounded-control border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary flex-1 max-w-md"
        />
        <Button type="submit" variant="secondary" size="medium">Search</Button>
        {q && (
          <Link href="/principal/students" className={getButtonClasses({ variant: "ghost", size: "medium", className: "no-underline" })}>
            Clear
          </Link>
        )}
      </form>

      <StudentsTable students={students} />

      {totalPages > 1 && (
        <div className="flex gap-2 justify-center mt-6">
          {page > 1 && (
            <Link
              href={`/principal/students?q=${q}&page=${page - 1}`}
              className="btn-secondary no-underline"
            >
              Previous
            </Link>
          )}
          <span className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/principal/students?q=${q}&page=${page + 1}`}
              className="btn-secondary no-underline"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
