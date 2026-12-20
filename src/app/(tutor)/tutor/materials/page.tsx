import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import MaterialsManager from "./MaterialsManager";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import { can } from "@/lib/rbac";

export const dynamic = "force-dynamic";


export const metadata = { title: "Learning Materials - Tutor" };

export default async function TutorMaterialsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "content.upload")) redirect("/403");

  const courses = await db.course.findMany({
    where: { ...teachingCourseWhere(session.user.id), status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      slug: true,
      blocks: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          title: true,
          order: true,
          lessons: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              title: true,
              type: true,
              notesS3Key: true,
              bunnyVideoId: true,
              isFree: true,
              isFreePreview: true,
              durationSec: true,
              archivedAt: true,
              releaseAt: true,
              visibleScope: true,
            },
          },
        },
      },
    },
    orderBy: { title: "asc" },
  });

  return (
    <MaterialsManager courses={courses.map((c) => ({
      ...c,
      blocks: c.blocks.map((b) => ({
        ...b,
        lessons: b.lessons.map((l) => ({
          ...l,
          archivedAt: l.archivedAt?.toISOString() ?? null,
          releaseAt: l.releaseAt?.toISOString() ?? null,
        })),
      })),
    }))} />
  );
}
