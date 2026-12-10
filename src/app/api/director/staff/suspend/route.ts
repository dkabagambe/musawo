import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { z } from "zod";

const SuspendSchema = z.object({
  userId: z.string().cuid(),
  reason: z.string().min(10).max(500),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "staff.suspend.initiate")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = SuspendSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { userId, reason } = parsed.data;

  // Cannot suspend yourself
  if (userId === session.user.id) {
    return NextResponse.json(
      { error: "You cannot suspend your own account" },
      { status: 400 }
    );
  }

  // Check if user exists and get their role
  const targetUser = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, status: true },
  });

  if (!targetUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Cannot suspend another Director
  if (targetUser.role === "DIRECTOR") {
    return NextResponse.json(
      { error: "Cannot suspend another Director account" },
      { status: 403 }
    );
  }

  // Check if already suspended
  if (targetUser.status === "SUSPENDED") {
    return NextResponse.json(
      { error: "Account is already suspended" },
      { status: 400 }
    );
  }

  // Suspend the account
  await db.user.update({
    where: { id: userId },
    data: { status: "SUSPENDED" },
  });

  // Create audit log
  await audit({
    actorId: session.user.id,
    action: "ACCOUNT_SUSPENDED",
    entityType: "User",
    entityId: userId,
    metadata: { reason, targetRole: targetUser.role },
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({
    success: true,
    message: `${targetUser.name}'s account has been suspended`,
  });
}
