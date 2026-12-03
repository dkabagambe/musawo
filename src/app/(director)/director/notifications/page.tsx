import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import NotificationsClient from "./NotificationsClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Notifications - Director" };

export default async function DirectorNotificationsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "approvals.decide")) redirect("/login");

  const [notifications, unreadCount] = await Promise.all([
    db.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    db.notification.count({
      where: { userId: session.user.id, readAt: null },
    }),
  ]);

  return (
    <NotificationsClient
      initialNotifications={notifications}
      initialUnreadCount={unreadCount}
    />
  );
}
