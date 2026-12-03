/**
 * Automated Payment Reminders Cron Job
 * 
 * This endpoint should be called daily (e.g., via cron job or Vercel Cron)
 * to send payment reminders to students with overdue payments.
 * 
 * Setup on Vercel:
 * Add to vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/cron/payment-reminders",
 *     "schedule": "0 9 * * *"
 *   }]
 * }
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 minutes

export async function GET(req: NextRequest) {
  try {
    // Verify cron secret for security
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET || "development-secret";
    
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const sentReminders: Array<{
      studentId: string;
      studentName: string;
      enrolmentId: string;
      courseName: string;
      balance: number;
      daysOverdue: number;
    }> = [];

    // Find all enrolments with outstanding balances
    const enrolments = await db.enrolment.findMany({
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
          take: 1, // Get the first overdue instalment
        },
        payments: {
          where: { status: "COMPLETED" },
          select: { amount: true },
        },
      },
    });

    for (const enrolment of enrolments) {
      // Calculate balance
      const totalPaid = enrolment.payments.reduce((sum, p) => sum + p.amount, 0);
      const courseFees = enrolment.course.fees || 0;
      const balance = courseFees - totalPaid;

      if (balance <= 0) continue; // Skip if fully paid

      // Check if there's an overdue instalment
      const overdueInstalment = enrolment.instalments[0];
      if (!overdueInstalment) continue;

      // Calculate days overdue
      const daysOverdue = Math.floor(
        (now.getTime() - new Date(overdueInstalment.dueDate).getTime()) / (1000 * 60 * 60 * 24)
      );

      // Check last reminder sent (avoid spamming)
      const lastReminder = await db.notification.findFirst({
        where: {
          userId: enrolment.user.id,
          type: "PAYMENT_REMINDER",
          subject: { contains: enrolment.course.title },
        },
        orderBy: { createdAt: "desc" },
      });

      // Send reminder if:
      // 1. No reminder sent yet, OR
      // 2. Last reminder was more than 3 days ago, OR
      // 3. Payment is more than 7 days overdue (send weekly)
      const daysSinceLastReminder = lastReminder
        ? Math.floor(
            (now.getTime() - new Date(lastReminder.createdAt).getTime()) / (1000 * 60 * 60 * 24)
          )
        : 999;

      const shouldSendReminder =
        !lastReminder ||
        daysSinceLastReminder >= 3 ||
        (daysOverdue >= 7 && daysSinceLastReminder >= 7);

      if (!shouldSendReminder) continue;

      // Determine urgency level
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

      // Mark enrolment as OVERDUE if not already
      if (enrolment.status !== "OVERDUE") {
        await db.enrolment.update({
          where: { id: enrolment.id },
          data: { status: "OVERDUE" },
        });
      }

      sentReminders.push({
        studentId: enrolment.user.id,
        studentName: enrolment.user.name,
        enrolmentId: enrolment.id,
        courseName: enrolment.course.title,
        balance,
        daysOverdue,
      });
    }

    // Log cron execution
    console.log(`[CRON] Payment reminders sent: ${sentReminders.length}`);

    return NextResponse.json({
      success: true,
      remindersSent: sentReminders.length,
      reminders: sentReminders,
      executedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[CRON] Error sending payment reminders:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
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
