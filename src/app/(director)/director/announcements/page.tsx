import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import SiteAnnouncementComposer from "@/components/dashboard/SiteAnnouncementComposer";

export const dynamic = "force-dynamic";
export const metadata = { title: "Announcements - Director" };

export default async function DirectorAnnouncementsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "announcements.send.all"))
    redirect("/director");

  const announcements = await db.announcement.findMany({
    where: { courseId: null },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    take: 20,
    include: { author: { select: { name: true } } },
  });

  const initial = announcements.map((a) => ({
    id: a.id,
    title: a.title,
    body: a.body,
    pinned: a.pinned,
    createdAt: a.createdAt.toISOString(),
    authorName: a.author?.name ?? undefined,
  }));

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Announcements" },
        ]}
        className="mb-4"
      />
      <PageHeader
        title="Announcements"
        subtitle="Send institution-wide announcements. Every active user receives a notification."
      />
      <div className="max-w-4xl">
        <SiteAnnouncementComposer initial={initial} />
      </div>
    </div>
  );
}
