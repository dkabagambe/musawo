import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import TutorMessagesClient from "./TutorMessagesClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Messages - Teaching Portal" };

export default async function TutorMessagesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "messaging.students.own")) redirect("/403");

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col" style={{ height: "calc(100vh - 72px)" }}>
      <div className="mb-4 flex-shrink-0">
        <h1 className="text-[28px] font-bold text-gray-900 dark:text-gray-100 leading-tight">Messages</h1>
        <p className="text-sm text-gray-500 mt-1">
          Direct messages with your students. Use the Message button on the Students page to start a conversation.
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <TutorMessagesClient currentUserId={session.user.id} />
      </div>
    </div>
  );
}
