import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
export const dynamic = "force-dynamic";


export const metadata = { title: "Payments - Admin" };

interface Props {
  searchParams: {
    status?: string;
    gateway?: string;
    from?: string;
    to?: string;
    page?: string;
  };
}

export default async function AdminPaymentsPage({ searchParams }: Props) {
  const session = await auth();
  // Admin can view payments and collect proof of payment
  if (!session?.user || !can(session.user.role, "payments.view"))
    redirect("/403");

  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 25;
  const skip = (page - 1) * take;

  const where: Record<string, unknown> = {};
  if (searchParams.status) where.status = searchParams.status;
  if (searchParams.gateway) where.gateway = searchParams.gateway;
  if (searchParams.from || searchParams.to) {
    where.createdAt = {
      ...(searchParams.from ? { gte: new Date(searchParams.from) } : {}),
      ...(searchParams.to
        ? { lte: new Date(searchParams.to + "T23:59:59Z") }
        : {}),
    };
  }

  const [payments, total, sumResult] = await Promise.all([
    db.payment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: {
        enrolment: {
          include: {
            user: { select: { name: true, email: true } },
            course: { select: { title: true } },
          },
        },
      },
    }),
    db.payment.count({ where }),
    db.payment.aggregate({ where, _sum: { amount: true } }),
  ]);

  const totalPages = Math.ceil(total / take);
  const totalSum = sumResult._sum.amount ?? 0;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl font-semibold text-portal-text mb-2">Payments</h1>
            <p className="text-[14px] text-portal-muted">
              Track and manage student payments, record transactions, and monitor revenue
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/payments/record"
              className="inline-flex items-center px-4 py-2 bg-portal-sidebar text-white rounded-lg hover:bg-opacity-90 transition-colors font-medium text-[14px] shadow-sm"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Record Payment
            </Link>
            <a
              href="/api/admin/payments/export"
              className="inline-flex items-center px-4 py-2 bg-white border border-portal-card-border text-portal-text rounded-lg hover:border-portal-sidebar transition-colors font-medium text-[14px]"
              download
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </a>
          </div>
        </div>
        <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-blue-500 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-[14px] font-medium text-blue-800">Quick Record Payment</p>
              <p className="text-[13px] text-blue-700 mt-1">
                Use "Record Payment" to immediately record cash or mobile money payments received from students
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <form method="GET" className="bg-white rounded-xl shadow-sm border border-portal-card-border p-6 mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[150px]">
            <label className="block text-[13px] font-medium text-portal-text mb-2">Status</label>
            <select
              name="status"
              defaultValue={searchParams.status ?? ""}
              className="w-full px-3 py-2 border border-portal-card-border rounded-lg bg-white text-[14px] focus:ring-2 focus:ring-portal-sidebar focus:border-portal-sidebar"
            >
              <option value="">All statuses</option>
              {[
                "PENDING",
                "PENDING_APPROVAL",
                "COMPLETED",
                "FAILED",
                "REFUNDED",
              ].map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-[13px] font-medium text-portal-text mb-2">Gateway</label>
            <select
              name="gateway"
              defaultValue={searchParams.gateway ?? ""}
              className="w-full px-3 py-2 border border-portal-card-border rounded-lg bg-white text-[14px] focus:ring-2 focus:ring-portal-sidebar focus:border-portal-sidebar"
            >
              <option value="">All gateways</option>
              {["PESAPAL", "FLUTTERWAVE", "MANUAL"].map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-[13px] font-medium text-portal-text mb-2">From Date</label>
            <input
              name="from"
              type="date"
              defaultValue={searchParams.from ?? ""}
              className="w-full px-3 py-2 border border-portal-card-border rounded-lg bg-white text-[14px] focus:ring-2 focus:ring-portal-sidebar focus:border-portal-sidebar"
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-[13px] font-medium text-portal-text mb-2">To Date</label>
            <input
              name="to"
              type="date"
              defaultValue={searchParams.to ?? ""}
              className="w-full px-3 py-2 border border-portal-card-border rounded-lg bg-white text-[14px] focus:ring-2 focus:ring-portal-sidebar focus:border-portal-sidebar"
            />
          </div>
          <button type="submit" className="inline-flex items-center px-4 py-2 bg-portal-sidebar text-white rounded-lg hover:bg-opacity-90 transition-colors font-medium text-[14px]">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Apply Filters
          </button>
          <a href="/admin/payments" className="inline-flex items-center px-4 py-2 bg-white border border-portal-card-border text-portal-text rounded-lg hover:border-portal-sidebar transition-colors font-medium text-[14px]">
            Clear
          </a>
        </div>
      </form>

      {/* Summary Stats */}
      <div className="grid gap-5 sm:grid-cols-2 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-portal-card-border p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[14px] font-medium text-portal-muted">Total Transactions</p>
              <p className="text-3xl font-bold text-portal-sidebar mt-2">{total.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-portal-primary-light rounded-xl">
              <svg className="h-8 w-8 text-portal-sidebar" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-portal-card-border p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[14px] font-medium text-portal-muted">Transaction Volume</p>
              <p className="text-3xl font-bold text-green-600 mt-2">UGX {totalSum.toLocaleString()}</p>
              {!searchParams.status && <p className="text-[13px] text-portal-muted mt-1">All statuses</p>}
            </div>
            <div className="p-3 bg-green-100 rounded-xl">
              <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-portal-card-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-portal-muted border-b border-portal-card-border bg-gray-50">
                <th className="py-3 px-6 font-semibold whitespace-nowrap">Student</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Course</th>
                <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">Amount</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Method</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Gateway</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 px-6 font-semibold whitespace-nowrap">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-portal-card-border">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-6 align-middle">
                    <p className="font-semibold text-[14px] text-portal-text">{p.enrolment.user.name}</p>
                    <p className="text-[13px] text-portal-muted mt-0.5">
                      {p.enrolment.user.email}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-portal-muted text-[13px] align-middle">
                    {p.enrolment.course.title}
                  </td>
                  <td className="py-3 px-4 font-semibold text-right align-middle text-[14px] text-portal-text whitespace-nowrap">
                    UGX {p.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-[13px] text-portal-muted align-middle">
                    {p.method.replace("_", " ")}
                  </td>
                  <td className="py-3 px-4 text-[13px] text-portal-muted align-middle">{p.gateway}</td>
                  <td className="py-3 px-4 align-middle">
                    {p.status === "COMPLETED" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        ✓ Paid
                      </span>
                    ) : p.status === "PENDING" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        ⏳ Pending
                      </span>
                    ) : p.status === "PENDING_APPROVAL" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        👀 Awaiting
                      </span>
                    ) : p.status === "FAILED" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        ✗ Failed
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {p.status}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-6 text-[13px] text-portal-muted align-middle whitespace-nowrap">
                    {new Date(p.createdAt).toLocaleDateString("en-UG", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric"
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-4 border-t border-portal-card-border bg-gray-50">
            <p className="text-[14px] text-portal-muted">
              Showing page <span className="font-semibold text-portal-text">{page}</span> of{" "}
              <span className="font-semibold text-portal-text">{totalPages}</span>
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <a
                  href={`/admin/payments?page=${page - 1}`}
                  className="inline-flex items-center px-4 py-2 bg-white border border-portal-card-border text-portal-text rounded-lg hover:border-portal-sidebar transition-colors font-medium text-[14px]"
                >
                  <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Previous
                </a>
              )}
              {page < totalPages && (
                <a
                  href={`/admin/payments?page=${page + 1}`}
                  className="inline-flex items-center px-4 py-2 bg-portal-sidebar text-white rounded-lg hover:bg-opacity-90 transition-colors font-medium text-[14px] shadow-sm"
                >
                  Next
                  <svg className="h-4 w-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
