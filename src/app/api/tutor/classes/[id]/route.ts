import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { requirePermission, ForbiddenError } from "@/lib/rbac";
import { teachingCourseWhere } from "@/lib/teaching/scope";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    requirePermission(session.user.role, "classes.manage");
  } catch (e) {
    if (e instanceof ForbiddenError) return NextResponse.json({ error: (e as Error).message }, { status: 403 });
    throw e;
  }

  // Confirm the class belongs to a course this tutor teaches
  const liveClass = await db.liveClass.findFirst({
    where: {
      id: params.id,
      course: teachingCourseWhere(session.user.id),
    },
    select: { id: true, status: true },
  });

  if (!liveClass) return NextResponse.json({ error: "Class not found" }, { status: 404 });
  
  // Only allow deleting past/ended classes (COMPLETED or CANCELLED)
  if (!["COMPLETED", "CANCELLED"].includes(liveClass.status)) {
    return NextResponse.json({ error: "Only past classes can be deleted. Use Cancel for upcoming classes." }, { status: 409 });
  }

  // Soft delete: set deletedAt timestamp to preserve attendance records
  await db.liveClass.update({
    where: { id: liveClass.id },
    data: { deletedAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}
