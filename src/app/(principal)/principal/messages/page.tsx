import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { ROLE_LABELS } from "@/lib/dashboard/widgets";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import DirectMessageComposer from "@/components/dashboard/DirectMessageComposer";
import MessageInbox from "@/components/dashboard/MessageInbox";
import ModerationView from "@/components/messaging/ModerationView";

export const dynamic = "force-dynamic";

export const metadata = { title: "Messages - Principal" };

export default async function PrincipalMessagesPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "messaging.send"))
    redirect("/principal");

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
    <>
      <Breadcrumb
        items={[
          { label: "Communication", href: "/principal" },
          { label: "Messages" },
        ]}
      />
      <PageHeader
        title="Messages"
        subtitle="Send direct messages and monitor conversations for safeguarding"
      />
      
      <main className="max-w-5xl mx-auto px-8 space-y-6">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Inbox</h2>
          <MessageInbox />
        </section>

        <DirectMessageComposer recipients={recipients} sentMessages={sentMessages} />

        {/* Safeguarding: moderation view of all direct conversations */}
        <section className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Safeguarding - Conversation Moderation</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            As Principal, you may view all direct conversations between tutors and students for safeguarding purposes.
            Every view is recorded in the audit log.
          </p>
          <ModerationView />
        </section>
      </main>
    </>
  );
}
