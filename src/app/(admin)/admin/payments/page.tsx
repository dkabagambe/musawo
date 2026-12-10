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
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold">Payments</h1>
          <div className="flex gap-2">
            <Link
              href="/admin/payments/record"
              className="btn-primary text-sm no-underline inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Record Payment
            </Link>
            <a
              href="/api/admin/payments/export"
              className="btn-outline text-sm no-underline"
              download
            >
              Export CSV
            </a>
          </div>
        </div>
        <p className="text-sm text-gray-500">
          Record manual payments or submit bank transfer proofs for approval.
        </p>
        <div className="mt-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-sm text-gray-700">
          <strong>💰 Record Payment:</strong> Click "Record Payment" to immediately record cash or mobile money payments received from students.
        </div>
      </div>

      {/* Filters */}
      <form method="GET" className="card mb-6 flex flex-wrap gap-3 items-end">
        <div>
          <label className="label text-xs">Status</label>
          <select
            name="status"
            defaultValue={searchParams.status ?? ""}
            className="input w-auto text-sm"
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
        <div>
          <label className="label text-xs">Gateway</label>
          <select
            name="gateway"
            defaultValue={searchParams.gateway ?? ""}
            className="input w-auto text-sm"
          >
            <option value="">All gateways</option>
            {["PESAPAL", "FLUTTERWAVE", "MANUAL"].map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label text-xs">From</label>
          <input
            name="from"
            type="date"
            defaultValue={searchParams.from ?? ""}
            className="input text-sm"
          />
        </div>
        <div>
          <label className="label text-xs">To</label>
          <input
            name="to"
            type="date"
            defaultValue={searchParams.to ?? ""}
            className="input text-sm"
          />
        </div>
        <button type="submit" className="btn-primary text-sm">
          Filter
        </button>
        <a href="/admin/payments" className="btn-ghost text-sm no-underline">
          Clear
        </a>
      </form>

      {/* Summary */}
      <div className="flex gap-4 mb-4">
        <div className="card py-3 px-5 flex-1 text-center">
          <p className="text-xl font-bold text-primary">
            {total.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500">Transactions</p>
        </div>
        <div className="card py-3 px-5 flex-1 text-center">
          <p className="text-xl font-bold text-success">
            UGX {totalSum.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500">Transaction volume{!searchParams.status ? " (all statuses)" : ""}</p>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b border-border">
              <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Student</th>
              <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Course</th>
              <th className="pb-3 pt-2 font-semibold pr-4 text-right whitespace-nowrap">Amount</th>
              <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Method</th>
              <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Gateway</th>
              <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Status</th>
              <th className="pb-3 pt-2 font-semibold whitespace-nowrap">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {payments.map((p) => (
              <tr key={p.id} className="hover:bg-surface/40 transition-colors">
                <td className="py-3.5 pr-4 align-middle">
                  <p className="font-semibold text-gray-900">{p.enrolment.user.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {p.enrolment.user.email}
                  </p>
                </td>
                <td className="py-3.5 pr-4 text-gray-600 text-xs align-middle">
                  {p.enrolment.course.title}
                </td>
                <td className="py-3.5 pr-4 font-semibold text-right align-middle text-gray-900">
                  UGX {p.amount.toLocaleString()}
                </td>
                <td className="py-3.5 pr-4 text-xs text-gray-600 align-middle">
                  {p.method.replace("_", " ")}
                </td>
                <td className="py-3.5 pr-4 text-xs text-gray-600 align-middle">{p.gateway}</td>
                <td className="py-3.5 pr-4 align-middle">
                  {p.status === "COMPLETED" ? (
                    <span className="badge badge-success text-xs">Paid</span>
                  ) : p.status === "PENDING" ? (
                    <span className="badge badge-warning text-xs">Pending</span>
                  ) : p.status === "PENDING_APPROVAL" ? (
                    <span className="badge badge-warning text-xs">
                      Awaiting approval
                    </span>
                  ) : p.status === "FAILED" ? (
                    <span className="badge badge-danger text-xs">Failed</span>
                  ) : (
                    <span className="badge text-xs">{p.status}</span>
                  )}
                </td>
                <td className="py-3.5 text-xs text-gray-500 align-middle whitespace-nowrap">
                  {new Date(p.createdAt).toLocaleDateString("en-UG")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-border">
            <p className="text-xs text-gray-400">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <a
                  href={`/admin/payments?page=${page - 1}`}
                  className="btn-outline text-xs px-3 py-1.5 no-underline"
                >
                  Previous
                </a>
              )}
              {page < totalPages && (
                <a
                  href={`/admin/payments?page=${page + 1}`}
                  className="btn-primary text-xs px-3 py-1.5 no-underline"
                >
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
