import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { z } from "zod";

const UpdateSchema = z.object({
  title: z.string().min(3).max(160).optional(),
  body: z.string().min(3).max(10000).optional(),
  pinned: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = UpdateSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const announcement = await db.announcement.findUnique({
    where: { id: params.id },
    select: { id: true, authorId: true },
  });

  if (!announcement) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Only the author or a principal/director can edit
  const isAdmin = can(session.user.role, "announcements.send.all");
  if (announcement.authorId !== session.user.id && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await db.announcement.update({
    where: { id: params.id },
    data: parsed.data,
  });

  return NextResponse.json({ announcement: updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const announcement = await db.announcement.findUnique({
    where: { id: params.id },
    select: { id: true, authorId: true },
  });

  if (!announcement) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Only the author or an admin/principal can delete
  const isAdmin = can(session.user.role, "announcements.send.all");
  if (announcement.authorId !== session.user.id && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.announcement.delete({ where: { id: params.id } });
  
  // Also delete all notifications sent for this announcement
  await db.notification.deleteMany({
    where: {
      type: "ANNOUNCEMENT",
      metadata: {
        path: ["announcementId"],
        equals: params.id,
      },
    },
  });
  
  return NextResponse.json({ ok: true });
}
