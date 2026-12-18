import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import { DashboardTabBody } from "@/components/dashboard/DashboardTabBody";
import type { DashboardTab } from "@/lib/dashboard/widgets";

export const metadata = { title: "Principal Overview" };
export const dynamic = "force-dynamic";

const VALID_TABS = new Set<string>([
  "general", "academics", "approvals", "reports",
]);

const TAB_LABELS: Record<string, string> = {
  general: "General Overview",
  academics: "Academic Dashboard",
  approvals: "Approvals & Requests",
  reports: "Reports & Analytics",
};

export default async function PrincipalPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.approve")) redirect("/dashboard");

  const tab = (searchParams.tab && VALID_TABS.has(searchParams.tab)
    ? searchParams.tab
    : "general") as DashboardTab;

  return (
    <>
      <PageHeader
        title="Principal Dashboard"
        subtitle={TAB_LABELS[tab] || "Overview of school operations"}
      />

      <DashboardTabBody
        userId={session.user.id}
        role={session.user.role}
        tab={tab}
      />
    </>
  );
}
