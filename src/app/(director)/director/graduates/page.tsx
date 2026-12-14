import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Button, { getButtonClasses } from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Graduates - Director" };

interface Props {
  searchParams: {
    q?: string;
    course?: string;
    year?: string;
    revoked?: string;
    page?: string;
  };
}

export default async function DirectorGraduatesPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "graduates.view")) redirect("/login");

  const q       = searchParams.q?.trim() ?? "";
  const course  = searchParams.course ?? "";
  const year    = searchParams.year ?? "";
  const revoked = searchParams.revoked === "1";
  const page    = Math.max(1, Number(searchParams.page ?? 1));
  const take    = 40;
  const skip    = (page - 1) * take;

  const certWhere: Record<string, unknown> = {
    revokedAt: revoked ? { not: null } : null,
  };
  if (course) certWhere.courseId = course;
  if (year)   certWhere.issuedAt = {
    gte: new Date(`${year}-01-01`),
    lt:  new Date(`${Number(year) + 1}-01-01`),
  };
  if (q) certWhere.user = { name: { contains: q, mode: "insensitive" } };

  const [certs, total, allCourses, yearStats] = await Promise.all([
    db.certificate.findMany({
      where:   certWhere,
      orderBy: revoked ? { revokedAt: "desc" } : { issuedAt: "desc" },
      take,
      skip,
      select: {
        id: true, uniqueId: true, issuedAt: true,
        revokedAt: true, revokedReason: true,
        user:   { select: { id: true, name: true, studentNumber: true, email: true, phone: true } },
        course: { select: { id: true, title: true, courseCode: true } },
      },
    }),
    db.certificate.count({ where: certWhere }),
    db.course.findMany({ select: { id: true, title: true }, orderBy: { title: "asc" } }),
    // Graduation counts by year
    db.$queryRaw<{ yr: number; cnt: bigint }[]>`
      SELECT EXTRACT(YEAR FROM "issuedAt")::int AS yr, COUNT(*)::bigint AS cnt
      FROM certificates
      WHERE "revokedAt" IS NULL
      GROUP BY yr
      ORDER BY yr DESC
      LIMIT 10
    `,
  ]);

  const totalPages = Math.ceil(total / take);

  // Available years from the stats
  const availableYears = yearStats.map((r) => r.yr);

  function qs(overrides: Record<string, string | number>) {
    const params = new URLSearchParams();
    if (q)      params.set("q",      q);
    if (course) params.set("course", course);
    if (year)   params.set("year",   year);
    if (revoked) params.set("revoked", "1");
    for (const [k, v] of Object.entries(overrides)) {
      const sv = String(v);
      if (sv) params.set(k, sv); else params.delete(k);
    }
    return `/director/graduates?${params.toString()}`;
  }

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Graduates" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Graduates"
        subtitle="Certificate records and graduate data"
        count={total}
        countLabel={`${total} ${revoked ? "revoked" : "issued"} ${total === 1 ? "certificate" : "certificates"}`}
        action={
          <a
            href={`/api/director/export/graduates?${new URLSearchParams({ q, course, year, revoked: revoked ? "1" : "" }).toString()}`}
            className={getButtonClasses({ variant: "secondary", size: "medium", className: "no-underline" })}
          >
            Export CSV
          </a>
        }
      />

      {/* Year breakdown */}
      {yearStats.length > 0 && !revoked && (
        <div className="flex flex-wrap gap-3 mb-6">
          {yearStats.map((r) => (
            <Link
              key={r.yr}
              href={qs({ year: r.yr, page: 1 })}
              className={`text-sm px-4 py-2 rounded-full no-underline whitespace-nowrap flex-shrink-0 ${
                year === String(r.yr)
                  ? "bg-primary text-white font-semibold"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-primary/10"
              }`}
            >
              {r.yr}: {Number(r.cnt)} {Number(r.cnt) === 1 ? "graduate" : "graduates"}
            </Link>
          ))}
        </div>
      )}

      {/* Filters */}
      <form method="GET" className="flex flex-wrap gap-3 items-end mb-6">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search graduate name..."
          className="h-11 min-h-[44px] px-4 rounded-control border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary flex-1 max-w-md"
        />
        <Select name="course" defaultValue={course}>
          <option value="">All programmes</option>
          {allCourses.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </Select>
        <Select name="year" defaultValue={year}>
          <option value="">All years</option>
          {availableYears.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </Select>
        <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 cursor-pointer h-11 px-3">
          <input
            type="checkbox"
            name="revoked"
            value="1"
            defaultChecked={revoked}
            className="rounded"
          />
          <span className="whitespace-nowrap">Show revoked only</span>
        </label>
        <Button type="submit" variant="secondary" size="medium">Filter</Button>
        {(q || course || year || revoked) && (
          <Link href="/director/graduates" className={getButtonClasses({ variant: "ghost", size: "medium", className: "no-underline" })}>
            Clear
          </Link>
        )}
      </form>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-border">
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Graduate</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Student No.</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Programme</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Certificate No.</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">{revoked ? "Revoked" : "Issued"}</th>
                {revoked && <th className="py-3 px-4 font-semibold whitespace-nowrap">Reason</th>}
                {!revoked && <th className="py-3 px-4 font-semibold whitespace-nowrap">Verify</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {certs.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors">
                  <td className="py-3.5 px-4 align-middle">
                    <Link
                      href={`/director/students/${c.user.id}`}
                      className="font-semibold text-primary hover:underline no-underline"
                    >
                      {c.user.name}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-gray-600 dark:text-gray-400 align-middle whitespace-nowrap">
                    {c.user.studentNumber ?? "-"}
                  </td>
                  <td className="py-3.5 px-4 text-sm text-gray-600 dark:text-gray-400 align-middle">{c.course.title}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-gray-900 dark:text-gray-100 align-middle whitespace-nowrap">{c.uniqueId}</td>
                  <td className="py-3.5 px-4 text-sm text-gray-600 dark:text-gray-400 align-middle whitespace-nowrap">
                    {revoked && c.revokedAt
                      ? formatDate(c.revokedAt)
                      : formatDate(c.issuedAt)}
                  </td>
                  {revoked && (
                    <td className="py-3.5 px-4 text-sm text-red-600 dark:text-red-400 align-middle">{c.revokedReason ?? "-"}</td>
                  )}
                  {!revoked && (
                    <td className="py-3.5 px-4 align-middle">
                      <Link
                        href={`/verify/${c.uniqueId}`}
                        className="text-sm text-accent hover:underline no-underline whitespace-nowrap"
                        prefetch={false}
                      >
                        Verify
                      </Link>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {certs.length === 0 && (
            <p className="text-center text-gray-400 py-10 text-sm">No graduates found.</p>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-between items-center px-4 py-4 border-t border-border bg-gray-50 dark:bg-gray-900/50">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link 
                  href={qs({ page: page - 1 })} 
                  className={getButtonClasses({ variant: "secondary", size: "medium", className: "no-underline" })}
                >
                  Previous
                </Link>
              )}
              {page < totalPages && (
                <Link 
                  href={qs({ page: page + 1 })} 
                  className={getButtonClasses({ variant: "primary", size: "medium", className: "no-underline" })}
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
