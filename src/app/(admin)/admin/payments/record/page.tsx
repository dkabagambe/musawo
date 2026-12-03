/**
 * /admin/payments/record
 *
 * Admin records manual payments received (cash, MTN, Airtel)
 */

import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import PageHeader from "@/components/ui/PageHeader";
import RecordPaymentForm from "./RecordPaymentForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = { title: "Record Payment - Admin" };
export const dynamic = "force-dynamic";

interface Props {
  searchParams: { studentId?: string };
}

export default async function RecordPaymentPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "payments.collect"))
    redirect("/403");

  // Get active students with enrolments
  const students = await db.user.findMany({
    where: {
      role: "STUDENT",
      status: { in: ["ACTIVE", "PENDING_ACCEPTANCE"] },
      enrolments: { some: {} },
    },
    select: {
      id: true,
      name: true,
      studentNumber: true,
      phone: true,
      enrolments: {
        where: { status: { notIn: ["COMPLETED", "CANCELLED", "REFUNDED"] } },
        select: {
          id: true,
          totalAmountUgx: true,
          paidAmountUgx: true,
          status: true,
          course: {
            select: {
              title: true,
              courseCode: true,
            },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  // If studentId provided, prefill that student
  const selectedStudent = searchParams.studentId
    ? students.find((s) => s.id === searchParams.studentId)
    : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Link
          href="/admin/payments"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary mb-3 no-underline transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to payments
        </Link>
        <PageHeader
          title="Record Payment"
          subtitle="Record manual payments received via mobile money or cash"
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
        <p className="font-medium mb-2">📱 Payment Recording</p>
        <ul className="space-y-1 list-disc list-inside text-blue-800">
          <li>Record payments received through MTN Mobile Money, Airtel Money, or cash</li>
          <li>Student will be notified immediately via email/SMS</li>
          <li>Balance updates in real-time on student's dashboard</li>
          <li>Receipt is generated automatically</li>
        </ul>
      </div>

      <RecordPaymentForm students={students} selectedStudent={selectedStudent} />
    </div>
  );
}
