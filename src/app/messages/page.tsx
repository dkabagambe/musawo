import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import MessagesClient from "./MessagesClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Messages" };

interface Props {
  searchParams: { with?: string };
}

export default async function MessagesPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Check if user has messaging permissions
  const canMessage =
    can(session.user.role, "messaging.students.own") ||
    can(session.user.role, "messaging.send");

  if (!canMessage) redirect("/403");

  // If 'with' parameter is provided, fetch that user
  let openWithUser = null;
  if (searchParams.with) {
    const targetUser = await db.user.findUnique({
      where: { id: searchParams.with },
      select: {
        id: true,
        name: true,
        role: true,
        avatarUrl: true,
        studentNumber: true,
      },
    });

    if (targetUser) {
      openWithUser = {
        id: targetUser.id,
        name: targetUser.name ?? "Unknown",
        role: targetUser.role,
        avatarUrl: targetUser.avatarUrl,
        studentNumber: targetUser.studentNumber,
      };
    }
  }

  return (
    <main className="max-w-6xl mx-auto space-y-4 p-4">
      <div className="portal-page-header">
        <h1 className="portal-page-title">Messages</h1>
        <p className="portal-page-subtitle">
          Direct messages with staff and students.
        </p>
      </div>
      {/* On mobile the bottom nav bar is ~60px tall; subtract it so the
          input row is never hidden behind it. On desktop the nav is hidden
          so the extra subtraction is 0 (the CSS variable falls back to 0px). */}
      <div style={{ height: "calc(100vh - 220px - var(--bottom-nav-h, 0px))", minHeight: 500 }}>
        <MessagesClient
          currentUserId={session.user.id}
          openWithUser={openWithUser}
        />
      </div>
    </main>
  );
}
