/**
 * /admin/announcements
 *
 * Unified page for administrative announcements and operational notices.
 * - Operational notices (class moved, room changed, office closed): sent immediately
 * - Institution-wide announcements: require Principal approval
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import PageHeader from "@/components/ui/PageHeader";
import AnnouncementsClient from "./AnnouncementsClient";

export const metadata: Metadata = {
  title: "Announcements - Admin",
};

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "announcements.manage"))
    redirect("/403");

  // Fetch courses and intakes for targeting
  const [courses, intakes, announcementsRaw] = await Promise.all([
    db.course.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, courseCode: true },
      orderBy: { courseCode: "asc" },
    }),
    db.intake.findMany({
      where: { isOpen: true },
      select: { id: true, label: true },
      orderBy: { startDate: "desc" },
    }),
    db.announcement.findMany({
      where: { createdById: session.user.id },
      include: {
        createdBy: { select: { name: true } },
        course: { select: { courseCode: true } },
        targetIntake: { select: { label: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  // Serialize dates for client component
  const announcements = announcementsRaw.map(a => ({
    ...a,
    createdAt: a.createdAt.toISOString(),
  }));

  return (
    <div className="portal-content">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-portal-text leading-tight mb-2">Announcements</h1>
          <p className="text-sm text-portal-muted">
            Create administrative announcements and operational notices
          </p>
        </div>
        <AnnouncementsClient
          courses={courses}
          intakes={intakes}
          initialAnnouncements={announcements}
        />
      </div>
    </div>
  );
}
