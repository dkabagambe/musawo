import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import UnifiedNotificationInbox from "@/components/notifications/UnifiedNotificationInbox";
export const dynamic = "force-dynamic";


export const metadata = { title: "Notifications - Admin" };

export default async function AdminNotificationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const notifications = await db.notification.findMany({
    where: {
      userId: session.user.id,
      channel: "IN_APP",
    },
    orderBy: { createdAt: "desc" },
    take: 100, // Increased from 50
  });

  const unreadCount = await db.notification.count({
    where: { userId: session.user.id, channel: "IN_APP", readAt: null },
  });

  return (
    <div className="p-8">
      <UnifiedNotificationInbox
        initialNotifications={notifications.map((notification) => ({
          id: notification.id,
          type: notification.type,
          subject: notification.subject,
          body: notification.body,
          readAt: notification.readAt?.toISOString() ?? null,
          createdAt: notification.createdAt.toISOString(),
          metadata: notification.metadata as Record<string, unknown> | null,
        }))}
        initialUnreadCount={unreadCount}
      />
    </div>
  );
}
