import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import UnifiedNotificationInbox from "@/components/notifications/UnifiedNotificationInbox";

export const dynamic = "force-dynamic";
export const metadata = { title: "Notifications - Director" };

export default async function DirectorNotificationsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "approvals.decide")) redirect("/login");

  const [notifications, unreadCount] = await Promise.all([
    db.notification.findMany({
      where: { userId: session.user.id, channel: "IN_APP" },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    db.notification.count({
      where: { userId: session.user.id, channel: "IN_APP", readAt: null },
    }),
  ]);

  return (
    <div className="container py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notifications</h1>
        <p className="text-muted-foreground">All system notifications and updates</p>
      </div>
      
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
