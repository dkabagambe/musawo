import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import NotificationInbox from "@/components/notifications/NotificationInbox";
export const dynamic = "force-dynamic";


export const metadata = { title: "Notifications - Admin" };

interface Props {
  searchParams: { unread?: string };
}

export default async function AdminNotificationsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const showUnread = searchParams.unread === "1";

  const notifications = await db.notification.findMany({
    where: {
      userId: session.user.id,
      channel: "IN_APP",
      ...(showUnread ? { readAt: null } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const unreadCount = await db.notification.count({
    where: { userId: session.user.id, channel: "IN_APP", readAt: null },
  });

  return (
    <NotificationInbox
      initialNotifications={notifications.map((notification) => ({
        id: notification.id,
        type: notification.type,
        subject: notification.subject,
        body: notification.body,
        readAt: notification.readAt?.toISOString() ?? null,
        createdAt: notification.createdAt.toISOString(),
      }))}
      initialUnreadCount={unreadCount}
      filterHref="/admin/notifications"
      showUnread={showUnread}
    />
  );
}
