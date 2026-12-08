import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { z } from "zod";

/**
 * POST /api/messages/send
 * Director, Principal, or Admin sends a direct message (notification) to a specific user.
 * Requires either `messaging.send` (Director/Principal) or `messaging.students.own` (Admin) permission.
 */
const SendSchema = z.object({
  recipientId: z.string().cuid(),
  subject:     z.string().min(1).max(160),
  body:        z.string().min(1).max(10000),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    console.log('[messages/send] User:', session.user.id, 'Role:', session.user.role);

    // Check if user has either messaging.send OR messaging.students.own permission
    const hasMessagingSend = can(session.user.role, "messaging.send");
    const hasMessagingStudentsOwn = can(session.user.role, "messaging.students.own");
    
    console.log('[messages/send] Permissions check:', {
      role: session.user.role,
      hasMessagingSend,
      hasMessagingStudentsOwn
    });
    
    if (!hasMessagingSend && !hasMessagingStudentsOwn) {
      console.log('[messages/send] Permission denied for role:', session.user.role);
      return NextResponse.json({ error: "Forbidden: You do not have permission to send messages" }, { status: 403 });
    }

    const parsed = SendSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid message", details: parsed.error.issues }, { status: 400 });

    if (parsed.data.recipientId === session.user.id)
      return NextResponse.json({ error: "Cannot send a message to yourself" }, { status: 400 });

    const recipient = await db.user.findUnique({
      where: { id: parsed.data.recipientId },
      select: { id: true, name: true, status: true },
    });
    if (!recipient) return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
    if (recipient.status !== "ACTIVE")
      return NextResponse.json({ error: "Recipient account is not active" }, { status: 400 });

    const notification = await db.notification.create({
      data: {
        userId:    recipient.id,
        channel:   "IN_APP",
        type:      "DIRECT_MESSAGE",
        subject:   parsed.data.subject,
        body:      parsed.data.body,
        metadata:  { fromUserId: session.user.id, fromName: session.user.name },
      },
    });

    await audit({
      actorId:    session.user.id,
      action:     "OPERATIONAL_NOTICE_SENT",
      entityType: "Notification",
      entityId:   notification.id,
      metadata:   {
        recipientId:   recipient.id,
        recipientName: recipient.name,
        subject:       parsed.data.subject,
        body:          parsed.data.body,
      },
    });

    return NextResponse.json({ notification, recipientName: recipient.name }, { status: 201 });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json(
      { 
        error: "Failed to send message", 
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
