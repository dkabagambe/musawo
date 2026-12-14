import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { ROLE_LABELS } from "@/lib/dashboard/widgets";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import DirectMessageComposer from "@/components/dashboard/DirectMessageComposer";
import MessageInbox from "@/components/dashboard/MessageInbox";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages - Director" };

export default async function DirectorMessagesPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "messaging.send"))
    redirect("/director");

  // All active users except self
  const users = await db.user.findMany({
    where: { status: "ACTIVE", id: { not: session.user.id } },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });

  const recipients = users.map((u) => ({
    id: u.id,
    name: u.name ?? "Unknown",
    role: ROLE_LABELS[u.role] ?? u.role,
  }));

  // Sent messages from the audit log
  const sentLogs = await db.auditLog.findMany({
    where: {
      actorId: session.user.id,
      action: "OPERATIONAL_NOTICE_SENT",
      entityType: "Notification",
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const sentMessages = sentLogs
    .map((log) => {
      const meta = log.metadata as Record<string, unknown> | null;
      return {
        id: log.id,
        recipientName: (meta?.recipientName as string) ?? "Unknown",
        subject: (meta?.subject as string) ?? "",
        body: (meta?.body as string) ?? "",
        createdAt: log.createdAt.toISOString(),
      };
    })
    .filter((m) => m.subject);

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Messages" },
        ]}
        className="mb-4"
      />
      
      <PageHeader
        title="Messages"
        subtitle="Send a direct message to a staff member or student. They receive it as a notification."
      />

      <div className="max-w-4xl space-y-6">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Inbox</h2>
          <MessageInbox />
        </section>

        <DirectMessageComposer recipients={recipients} sentMessages={sentMessages} />
      </div>
    </div>
  );
}
