/**
 * POST /api/admin/payments/upload-receipt
 *
 * Upload payment receipt (image or PDF) for record-keeping
 * Simplified version - stores file info in audit log
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !can(session.user.role, "payments.collect")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const uploadedBy = formData.get("uploadedBy") as string;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    const validTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf'
    ];
    
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Please upload an image (JPG, PNG, GIF, WebP) or PDF." },
        { status: 400 }
      );
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size exceeds 10MB limit" },
        { status: 400 }
      );
    }

    // Generate reference ID for the upload
    const timestamp = Date.now();
    const receiptId = `RCPT-${timestamp}`;

    // Log the upload in audit trail
    await logAudit({
      userId: session.user.id,
      action: "STUDENT_DOCUMENT_UPLOADED",
      entityType: "PAYMENT_RECEIPT",
      entityId: receiptId,
      details: {
        filename: file.name,
        fileSize: file.size,
        fileType: file.type,
        uploadedBy: uploadedBy || session.user.name,
        receiptId,
        note: "Receipt uploaded for record-keeping",
      },
    });

    return NextResponse.json({
      success: true,
      message: `Receipt "${file.name}" uploaded successfully! Receipt ID: ${receiptId}`,
      receiptId,
      filename: file.name,
    });

  } catch (error) {
    console.error("Receipt upload error:", error);
    
    return NextResponse.json(
      { error: "Failed to upload receipt. Please try again." },
      { status: 500 }
    );
  }
}
