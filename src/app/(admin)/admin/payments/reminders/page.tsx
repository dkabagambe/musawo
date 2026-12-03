/**
 * /admin/payments/reminders
 *
 * Manual payment reminder management and on-demand sending.
 */

import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import PageHeader from "@/components/ui/PageHeader";
import PaymentRemindersClient from "./PaymentRemindersClient";

export const metadata = {
  title: "Payment Reminders - Admin",
};

export const dynamic = "force-dynamic";

export default async function PaymentRemindersPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "payments.view"))
    redirect("/403");

  const now = new Date();

  // Get all students with overdue payments
  const overdueEnrolments = await db.enrolment.findMany({
    where: {
      status: { in: ["PENDING_PAYMENT", "PARTIALLY_PAID", "OVERDUE"] },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          studentNumber: true,
        },
      },
      course: {
        select: {
          id: true,
          title: true,
          courseCode: true,
          fees: true,
        },
      },
      intake: {
        select: {
          label: true,
          startDate: true,
        },
      },
      instalments: {
        where: {
          paidAt: null,
          dueDate: { lte: now },
        },
        orderBy: { number: "asc" },
      },
      payments: {
        where: { status: "COMPLETED" },
        select: { amount: true },
      },
    },
    orderBy: [
      { status: "desc" }, // OVERDUE first
      { user: { name: "asc" } },
    ],
  });

  // Calculate balances and filter
  const studentsWithBalance = overdueEnrolments
    .map((enrolment) => {
      const totalPaid = enrolment.payments.reduce((sum, p) => sum + p.amount, 0);
      const balance = (enrolment.course.fees || 0) - totalPaid;
      
      if (balance <= 0 || enrolment.instalments.length === 0) return null;

      const firstOverdueInstalment = enrolment.instalments[0]!;
      const daysOverdue = Math.floor(
        (now.getTime() - new Date(firstOverdueInstalment.dueDate).getTime()) / (1000 * 60 * 60 * 24)
      );

      return {
        studentId: enrolment.user.id,
        studentNumber: enrolment.user.studentNumber,
        studentName: enrolment.user.name,
        studentEmail: enrolment.user.email,
        enrolmentId: enrolment.id,
        courseCode: enrolment.course.courseCode,
        courseName: enrolment.course.title,
        intakeLabel: enrolment.intake.label,
        balance,
        instalmentNumber: firstOverdueInstalment.number,
        instalmentAmount: firstOverdueInstalment.amount,
        daysOverdue,
        status: enrolment.status,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Payment Reminders"
        subtitle="Send automated reminders to students with overdue payments"
      />
      <PaymentRemindersClient students={studentsWithBalance} />
    </div>
  );
}
