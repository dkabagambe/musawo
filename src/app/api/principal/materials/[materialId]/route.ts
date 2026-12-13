import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { NextRequest, NextResponse } from "next/server";

// PATCH /api/principal/materials/[materialId] - Update material
export async function PATCH(
  req: NextRequest,
  { params }: { params: { materialId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user || !can(session.user.role, "materials.upload")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { materialId } = params;
    const body = await req.json();
    const { title, isFreePreview } = body;

    // Validate
    if (!title || title.trim().length < 3) {
      return NextResponse.json(
        { error: "Title must be at least 3 characters" },
        { status: 400 }
      );
    }

    // Check if material exists
    const material = await db.lesson.findUnique({
      where: { id: materialId },
    });

    if (!material) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    // Update the material
    const updated = await db.lesson.update({
      where: { id: materialId },
      data: {
        title: title.trim(),
        isFreePreview: isFreePreview ?? false,
      },
    });

    // Log the update
    await db.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "UPDATE",
        entityType: "Lesson",
        entityId: materialId,
        changes: JSON.stringify({ title, isFreePreview }),
      },
    });

    return NextResponse.json({ success: true, material: updated });
  } catch (error) {
    console.error("Failed to update material:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/principal/materials/[materialId] - Delete material
export async function DELETE(
  req: NextRequest,
  { params }: { params: { materialId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user || !can(session.user.role, "materials.manage")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { materialId } = params;

    // Check if material exists
    const material = await db.lesson.findUnique({
      where: { id: materialId },
      include: {
        _count: {
          select: { progress: true },
        },
      },
    });

    if (!material) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    // Check if students have progress on this material
    if (material._count.progress > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete: ${material._count.progress} student(s) have progress on this material`,
        },
        { status: 400 }
      );
    }

    // Delete the material
    await db.lesson.delete({
      where: { id: materialId },
    });

    // Log the deletion
    await db.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "DELETE",
        entityType: "Lesson",
        entityId: materialId,
        changes: JSON.stringify({ title: material.title }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete material:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
