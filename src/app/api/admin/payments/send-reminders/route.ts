import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { z } from "zod";

const SendRemindersSchema = z.object({
  studentIds: z.array(z.string().cuid()),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !can(session.user.role, "payments.view")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { studentIds } = SendRemindersSchema.parse(body);

    if (studentIds.length === 0) {
      return NextResponse.json(
        { error: "No students selected" },
        { status: 400 }
      );
    }

    const now = new Date();
    let sent = 0;
    let failed = 0;

    for (const studentId of studentIds) {
      try {
        // Get student's overdue enrolments
        const enrolments = await db.enrolment.findMany({
          where: {
            userId: studentId,
            status: { in: ["PENDING_PAYMENT", "PARTIALLY_PAID", "OVERDUE"] },
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            course: {
              select: {
                title: true,
                fees: true,
              },
            },
            instalments: {
              where: {
                paidAt: null,
                dueDate: { lte: now },
              },
              orderBy: { number: "asc" },
              take: 1,
            },
            payments: {
              where: { status: "COMPLETED" },
              select: { amount: true },
            },
          },
        });

        if (enrolments.length === 0) continue;

        // Process each enrolment
        for (const enrolment of enrolments) {
          const totalPaid = enrolment.payments.reduce((sum, p) => sum + p.amount, 0);
          const balance = (enrolment.course.fees || 0) - totalPaid;

          if (balance <= 0 || enrolment.instalments.length === 0) continue;

          const overdueInstalment = enrolment.instalments[0]!;
          const daysOverdue = Math.floor(
            (now.getTime() - new Date(overdueInstalment.dueDate).getTime()) / (1000 * 60 * 60 * 24)
          );

          // Determine urgency
          let urgencyLevel: "gentle" | "standard" | "urgent";
          if (daysOverdue <= 3) {
            urgencyLevel = "gentle";
          } else if (daysOverdue <= 7) {
            urgencyLevel = "standard";
          } else {
            urgencyLevel = "urgent";
          }

          // Create notification
          await db.notification.create({
            data: {
              userId: enrolment.user.id,
              subject: `Payment Reminder: ${enrolment.course.title}`,
              body: getReminderMessage(urgencyLevel, {
                courseName: enrolment.course.title,
                balance,
                daysOverdue,
                instalmentAmount: overdueInstalment.amount,
                instalmentNumber: overdueInstalment.number,
              }),
              type: "PAYMENT_REMINDER",
            },
          });

          // Send email
          if (enrolment.user.email) {
            const { sendEmail } = await import("@/lib/email");
            await sendEmail({
              to: enrolment.user.email,
              subject: `Payment Reminder - ${enrolment.course.title} - Musawo Training Center`,
              template: "payment-reminder",
              variables: {
                name: enrolment.user.name,
                courseName: enrolment.course.title,
                balance: `UGX ${balance.toLocaleString()}`,
                daysOverdue: daysOverdue.toString(),
                instalmentAmount: `UGX ${overdueInstalment.amount.toLocaleString()}`,
                instalmentNumber: overdueInstalment.number.toString(),
                urgencyLevel,
                portalUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "https://www.musawo.ug"}/dashboard/payments`,
                supportEmail: process.env.SUPPORT_EMAIL || "support@musawo.ug",
              },
            });
          }

          sent++;
        }
      } catch (error) {
        console.error(`Failed to send reminder to student ${studentId}:`, error);
        failed++;
      }
    }

    return NextResponse.json({
      success: true,
      sent,
      failed,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Error sending payment reminders:", error);
    return NextResponse.json(
      { error: "Failed to send reminders" },
      { status: 500 }
    );
  }
}

function getReminderMessage(
  urgency: "gentle" | "standard" | "urgent",
  data: {
    courseName: string;
    balance: number;
    daysOverdue: number;
    instalmentAmount: number;
    instalmentNumber: number;
  }
): string {
  const { courseName, balance, daysOverdue, instalmentAmount, instalmentNumber } = data;

  switch (urgency) {
    case "gentle":
      return `Hi! This is a friendly reminder that Phase ${instalmentNumber} payment of UGX ${instalmentAmount.toLocaleString()} for ${courseName} is now due. Your current balance is UGX ${balance.toLocaleString()}. Please submit your payment to continue enjoying uninterrupted access to your course.`;

    case "standard":
      return `Your Phase ${instalmentNumber} payment for ${courseName} is ${daysOverdue} days overdue. Amount due: UGX ${instalmentAmount.toLocaleString()}. Total balance: UGX ${balance.toLocaleString()}. Please settle your payment as soon as possible to maintain your course access.`;

    case "urgent":
      return `URGENT: Your payment for ${courseName} is ${daysOverdue} days overdue. Your course access may be suspended if payment is not received soon. Amount due: UGX ${instalmentAmount.toLocaleString()}. Total balance: UGX ${balance.toLocaleString()}. Please contact the finance office immediately if you're experiencing difficulties.`;
  }
}
