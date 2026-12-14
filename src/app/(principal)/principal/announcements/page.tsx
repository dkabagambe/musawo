import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import SiteAnnouncementComposer from "@/components/dashboard/SiteAnnouncementComposer";

export const dynamic = "force-dynamic";
export const metadata = { title: "Announcements - Principal" };

export default async function PrincipalAnnouncementsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "announcements.send.all"))
    redirect("/principal");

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
          { label: "Communication", href: "/principal" },
          { label: "Announcements" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Announcements"
        subtitle="Send institution-wide announcements. Every active user receives a notification."
        count={announcements.length}
        countLabel={`${announcements.length} ${announcements.length === 1 ? "announcement" : "announcements"}`}
      />

      <SiteAnnouncementComposer initial={initial} />
    </div>
  );
}
