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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Payments</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Track and manage student payments, record transactions, and monitor revenue
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/admin/payments/record"
              className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm shadow-sm"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Record Payment
            </Link>
            <a
              href="/api/admin/payments/export"
              className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium text-sm"
              download
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </a>
          </div>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-lg p-4">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-blue-500 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Quick Record Payment</p>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                Use "Record Payment" to immediately record cash or mobile money payments received from students
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <form method="GET" className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
            <select
              name="status"
              defaultValue={searchParams.status ?? ""}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:ring-2 focus:ring-primary focus:border-primary"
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
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Gateway</label>
            <select
              name="gateway"
              defaultValue={searchParams.gateway ?? ""}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:ring-2 focus:ring-primary focus:border-primary"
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
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">From Date</label>
            <input
              name="from"
              type="date"
              defaultValue={searchParams.from ?? ""}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">To Date</label>
            <input
              name="to"
              type="date"
              defaultValue={searchParams.to ?? ""}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <button type="submit" className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Apply Filters
          </button>
          <a href="/admin/payments" className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium text-sm">
            Clear
          </a>
        </div>
      </form>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Transactions</p>
              <p className="text-3xl font-bold text-primary mt-2">{total.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-primary/10 rounded-full">
              <svg className="h-8 w-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Transaction Volume</p>
              <p className="text-3xl font-bold text-green-600 mt-2">UGX {totalSum.toLocaleString()}</p>
              {!searchParams.status && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">All statuses</p>}
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                <th className="pb-3 pt-4 px-6 font-semibold whitespace-nowrap">Student</th>
                <th className="pb-3 pt-4 px-4 font-semibold whitespace-nowrap">Course</th>
                <th className="pb-3 pt-4 px-4 font-semibold text-right whitespace-nowrap">Amount</th>
                <th className="pb-3 pt-4 px-4 font-semibold whitespace-nowrap">Method</th>
                <th className="pb-3 pt-4 px-4 font-semibold whitespace-nowrap">Gateway</th>
                <th className="pb-3 pt-4 px-4 font-semibold whitespace-nowrap">Status</th>
                <th className="pb-3 pt-4 px-6 font-semibold whitespace-nowrap">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="py-4 px-6 align-middle">
                    <p className="font-semibold text-gray-900 dark:text-white">{p.enrolment.user.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {p.enrolment.user.email}
                    </p>
                  </td>
                  <td className="py-4 px-4 text-gray-600 dark:text-gray-300 text-xs align-middle">
                    {p.enrolment.course.title}
                  </td>
                  <td className="py-4 px-4 font-semibold text-right align-middle text-gray-900 dark:text-white whitespace-nowrap">
                    UGX {p.amount.toLocaleString()}
                  </td>
                  <td className="py-4 px-4 text-xs text-gray-600 dark:text-gray-300 align-middle">
                    {p.method.replace("_", " ")}
                  </td>
                  <td className="py-4 px-4 text-xs text-gray-600 dark:text-gray-300 align-middle">{p.gateway}</td>
                  <td className="py-4 px-4 align-middle">
                    {p.status === "COMPLETED" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200">
                        ✓ Paid
                      </span>
                    ) : p.status === "PENDING" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200">
                        ⏳ Pending
                      </span>
                    ) : p.status === "PENDING_APPROVAL" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200">
                        👀 Awaiting
                      </span>
                    ) : p.status === "FAILED" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200">
                        ✗ Failed
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                        {p.status}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-xs text-gray-500 dark:text-gray-400 align-middle whitespace-nowrap">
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Showing page <span className="font-semibold text-gray-900 dark:text-white">{page}</span> of{" "}
              <span className="font-semibold text-gray-900 dark:text-white">{totalPages}</span>
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <a
                  href={`/admin/payments?page=${page - 1}`}
                  className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium text-sm"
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
                  className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm shadow-sm"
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
                  Next
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
