import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import StudentMessagesClient from "./StudentMessagesClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Messages - Student" };

interface Props {
  searchParams: { with?: string };
}

export default async function StudentMessagesPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // If ?with=userId is in the URL (e.g. tapped from a notification),
  // fetch that user so ConversationPanel can auto-open their conversation.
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
    <div className="messages-page-shell">
      <StudentMessagesClient
        currentUserId={session.user.id}
        openWithUser={openWithUser}
      />
    </div>
  );
}
