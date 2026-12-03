import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";

interface CSVRow {
  studentNumber: string;
  amount: string;
  method: string;
  referenceNumber?: string;
  bankName?: string;
  notes?: string;
}

interface ImportError {
  row: number;
  error: string;
  data: any;
}

interface SuccessfulPayment {
  studentNumber: string;
  studentName: string;
  amount: number;
  course: string;
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !can(session.user.role, "payments.collect")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.name.endsWith(".csv")) {
      return NextResponse.json({ error: "File must be a CSV" }, { status: 400 });
    }

    // Read and parse CSV
    const text = await file.text();
    const lines = text.split("\n").filter((line) => line.trim());

    if (lines.length < 2) {
      return NextResponse.json(
        { error: "CSV file is empty or has no data rows" },
        { status: 400 }
      );
    }

    // Parse header
    const header = lines[0]!.split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
    const requiredColumns = ["studentNumber", "amount", "method"];
    const missingColumns = requiredColumns.filter((col) => !header.includes(col));

    if (missingColumns.length > 0) {
      return NextResponse.json(
        { error: `Missing required columns: ${missingColumns.join(", ")}` },
        { status: 400 }
      );
    }

    // Parse rows
    const rows: CSVRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i]!.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
      const row: any = {};
      header.forEach((col, idx) => {
        row[col] = values[idx] || "";
      });
      rows.push(row);
    }

    // Process payments
    const errors: ImportError[] = [];
    const successfulPayments: SuccessfulPayment[] = [];
    let processed = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]!;
      const rowNumber = i + 2; // +2 because header is row 1

      try {
        // Validate required fields
        if (!row.studentNumber) {
          throw new Error("Student number is required");
        }
        if (!row.amount) {
          throw new Error("Amount is required");
        }
        if (!row.method) {
          throw new Error("Payment method is required");
        }

        // Parse amount
        const amount = parseInt(row.amount);
        if (isNaN(amount) || amount <= 0) {
          throw new Error("Invalid amount");
        }

        // Validate method
        const validMethods = ["MTN_MOMO", "AIRTEL_MONEY", "BANK_TRANSFER", "CARD", "MANUAL"];
        if (!validMethods.includes(row.method)) {
          throw new Error(
            `Invalid payment method. Must be one of: ${validMethods.join(", ")}`
          );
        }

        // Find student
        const student = await db.user.findFirst({
          where: {
            studentNumber: row.studentNumber,
            role: "STUDENT",
          },
          select: {
            id: true,
            name: true,
            email: true,
            enrolments: {
              where: { status: { in: ["PENDING_PAYMENT", "PARTIALLY_PAID", "ACTIVE"] } },
              include: {
                course: { select: { id: true, title: true, courseCode: true, fees: true } },
              },
              orderBy: { createdAt: "desc" },
              take: 1,
            },
          },
        });

        if (!student) {
          throw new Error(`Student not found: ${row.studentNumber}`);
        }

        if (student.enrolments.length === 0) {
          throw new Error(`Student has no active enrolments`);
        }

        const enrolment = student.enrolments[0]!;

        // Calculate balance
        const existingPayments = await db.payment.findMany({
          where: {
            enrolmentId: enrolment.id,
            status: "COMPLETED",
          },
          select: { amount: true },
        });

        const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0) + amount;
        const courseFees = enrolment.course.fees || 0;
        const balance = courseFees - totalPaid;

        // Create payment
        const payment = await db.payment.create({
          data: {
            enrolmentId: enrolment.id,
            amount,
            method: row.method as any,
            gateway: "MANUAL",
            status: "COMPLETED",
            paidAt: new Date(),
            bankTransferRef: row.referenceNumber || undefined,
            bankName: row.bankName || undefined,
            bankApprovedBy: session.user.id,
            bankApprovedAt: new Date(),
            notes: row.notes || `Bulk import by ${session.user.name}`,
          },
        });

        // Update enrolment status
        let newStatus = enrolment.status;
        if (balance <= 0) {
          newStatus = "ACTIVE";
        } else if (totalPaid > 0 && balance > 0) {
          newStatus = "PARTIALLY_PAID";
        }

        if (newStatus !== enrolment.status) {
          await db.enrolment.update({
            where: { id: enrolment.id },
            data: { status: newStatus },
          });
        }

        // Create notification
        await db.notification.create({
          data: {
            userId: student.id,
            subject: "Payment Recorded",
            body: `Your payment of UGX ${amount.toLocaleString()} for ${enrolment.course.title} has been recorded. ${
              balance > 0
                ? `Your remaining balance is UGX ${balance.toLocaleString()}.`
                : "Your account is now fully paid."
            }`,
            type: "PAYMENT",
          },
        });

        // Send email
        if (student.email) {
          const { sendEmail } = await import("@/lib/email");
          void sendEmail({
            to: student.email,
            subject: "Payment Recorded - Musawo Training Center",
            template: "payment-receipt",
            variables: {
              name: student.name,
              amount: `UGX ${amount.toLocaleString()}`,
              courseName: enrolment.course.title,
              date: new Date().toLocaleDateString("en-UG", { dateStyle: "long" }),
              paymentRef: row.referenceNumber || payment.id,
              portalUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "https://www.musawo.ug"}/dashboard/payments`,
              balance: balance > 0 ? `UGX ${balance.toLocaleString()}` : "UGX 0",
              totalPaid: `UGX ${totalPaid.toLocaleString()}`,
              courseFees: `UGX ${courseFees.toLocaleString()}`,
            },
          });
        }

        // Audit log
        await audit({
          actorId: session.user.id,
          action: "PAYMENT_CONFIRMED",
          entityType: "Payment",
          entityId: payment.id,
          metadata: {
            enrolmentId: enrolment.id,
            studentId: student.id,
            amount,
            method: row.method,
            totalPaid,
            balance,
            recordedBy: session.user.name,
            source: "bulk_import",
          },
        });

        successfulPayments.push({
          studentNumber: row.studentNumber,
          studentName: student.name,
          amount,
          course: enrolment.course.title,
        });

        processed++;
      } catch (error) {
        errors.push({
          row: rowNumber,
          error: error instanceof Error ? error.message : "Unknown error",
          data: row,
        });
      }
    }

    return NextResponse.json({
      success: errors.length === 0,
      processed,
      failed: errors.length,
      errors,
      payments: successfulPayments,
    });
  } catch (error) {
    console.error("Error processing CSV import:", error);
    return NextResponse.json(
      { error: "Failed to process CSV import" },
      { status: 500 }
    );
  }
}
