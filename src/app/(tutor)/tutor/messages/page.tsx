import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import TutorMessagesClient from "./TutorMessagesClient";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";

export const dynamic = "force-dynamic";

export const metadata = { title: "Messages - Teaching Portal" };

export default async function TutorMessagesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "messaging.students.own")) redirect("/403");

  return (
    <Container className="flex flex-col" style={{ height: "calc(100vh - 120px)" }}>
      <PageHeader
        title="Messages"
        subtitle="Direct messages with your students"
        className="flex-shrink-0 mb-6"
      />
      <div className="flex-1 min-h-0">
        <TutorMessagesClient currentUserId={session.user.id} />
      </div>
    </Container>
  );
}
