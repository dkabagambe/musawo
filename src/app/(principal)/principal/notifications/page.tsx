import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import NotificationsClient from "./NotificationsClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Notifications - Principal" };

export default async function PrincipalNotificationsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.approve"))
    redirect("/login");

  const [notifications, unreadCount] = await Promise.all([
    db.notification.findMany({
      where: { userId: session.user.id, channel: "IN_APP" },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    db.notification.count({
      where: { userId: session.user.id, channel: "IN_APP", readAt: null },
    }),
  ]);

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Communication", href: "/principal" },
          { label: "Notifications" },
        ]}
      />
      <PageHeader
        title="Notifications"
        subtitle="View and manage your notifications"
        count={unreadCount}
        countLabel={`${unreadCount} unread`}
      />
      <NotificationsClient
        initialNotifications={notifications}
        initialUnreadCount={unreadCount}
      />
    </>
  );
}
