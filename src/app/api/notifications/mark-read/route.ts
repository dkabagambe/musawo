import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";

const requestSchema = z
  .object({
    id: z.string().min(1).optional(),
    type: z.string().min(1).max(80).optional(),
    types: z.array(z.string().min(1).max(80)).min(1).max(10).optional(),
    announcementId: z.string().min(1).optional(),
  })
  .strict()
  .refine((value) => !(value.id && (value.type || value.types || value.announcementId)))
  .refine((value) => !(value.type && value.types))
  .refine((value) => Boolean(value.types) === Boolean(value.announcementId));

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rawBody = await req.text();
  let body: unknown = {};
  if (rawBody.trim()) {
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid notification read request" }, { status: 400 });
  }

  const { id, type, types, announcementId } = parsed.data;
  const baseWhere = {
    userId: session.user.id,
    channel: "IN_APP" as const,
    readAt: null,
  };
  let updatedCount: number;

  if (announcementId && types) {
    const candidates = await db.notification.findMany({
      where: {
        ...baseWhere,
        type: { in: types },
        metadata: { path: ["announcementId"], string_contains: announcementId },
      },
      select: { id: true, metadata: true, entityType: true, entityId: true },
    });
    const matchingIds = candidates
      .filter(({ metadata }) =>
        metadata !== null &&
        typeof metadata === "object" &&
        !Array.isArray(metadata) &&
        metadata.announcementId === announcementId,
      )
      .map(({ id: notificationId }) => notificationId);
    const result = matchingIds.length > 0
      ? await db.notification.updateMany({
          where: {
            ...baseWhere,
            id: { in: matchingIds },
            type: { in: types },
          },
          data: { readAt: new Date(), status: "READ" },
        })
      : { count: 0 };
    updatedCount = result.count;
    
    // Create approval views for any approval-related notifications
    const approvalNotifications = candidates.filter(n => 
      n.entityType === "APPROVAL_REQUEST" && n.entityId
    );
    for (const notification of approvalNotifications) {
      if (notification.entityId) {
        await db.approvalView.upsert({
          where: {
            approvalId_userId: {
              approvalId: notification.entityId,
              userId: session.user.id,
            },
          },
          create: {
            approvalId: notification.entityId,
            userId: session.user.id,
          },
          update: {
            viewedAt: new Date(),
          },
        });
      }
    }
  } else {
    // Single notification or type-based update
    const toUpdate = id 
      ? await db.notification.findFirst({
          where: { ...baseWhere, id },
          select: { id: true, entityType: true, entityId: true },
        })
      : null;
    
    const result = await db.notification.updateMany({
      where: {
        ...baseWhere,
        ...(id ? { id } : {}),
        ...(type ? { type } : {}),
      },
      data: { readAt: new Date(), status: "READ" },
    });
    updatedCount = result.count;
    
    // Create approval view if this is an approval notification
    if (toUpdate?.entityType === "APPROVAL_REQUEST" && toUpdate.entityId) {
      await db.approvalView.upsert({
        where: {
          approvalId_userId: {
            approvalId: toUpdate.entityId,
            userId: session.user.id,
          },
        },
        create: {
          approvalId: toUpdate.entityId,
          userId: session.user.id,
        },
        update: {
          viewedAt: new Date(),
        },
      });
    }
  }

  if (id && updatedCount === 0) {
    const notification = await db.notification.findFirst({
      where: { id, userId: session.user.id, channel: "IN_APP" },
      select: { id: true },
    });
    if (!notification) return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const unreadCount = await db.notification.count({
    where: { 
      userId: session.user.id, 
      channel: "IN_APP", 
      status: { in: ["UNREAD", "READ"] }, // Exclude RESOLVED
    },
  });
  return NextResponse.json({ updated: updatedCount, unreadCount });
}
