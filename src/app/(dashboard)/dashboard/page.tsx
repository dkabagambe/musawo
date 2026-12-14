import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { DashboardTabBody } from "@/components/dashboard/DashboardTabBody";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import type { DashboardTab } from "@/lib/dashboard/widgets";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const VALID_TABS = new Set<string>([
  "general",
  "studies",
  "finance",
  "classes",
]);

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const tab = (searchParams.tab && VALID_TABS.has(searchParams.tab)
    ? searchParams.tab
    : "general") as DashboardTab;

  return (
    <Container>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your studies, attendance, and upcoming classes"
      />
      <DashboardTabBody
        userId={session.user.id}
        role={session.user.role}
        tab={tab}
      />
    </Container>
  );
}
