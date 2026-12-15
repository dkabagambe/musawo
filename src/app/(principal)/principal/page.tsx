import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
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
      <Breadcrumb
        items={[
          { label: "Principal Dashboard" },
        ]}
      />
      <PageHeader
        title="Principal Dashboard"
        subtitle={TAB_LABELS[tab] || "Overview of school operations"}
      />
      
      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-8 mb-6">
        <div className="flex gap-2 flex-wrap border-b border-gray-200 dark:border-gray-800">
          {[
            { value: "general", label: "General" },
            { value: "academics", label: "Academics" },
            { value: "approvals", label: "Approvals" },
            { value: "reports", label: "Reports" },
          ].map((tabOption) => (
            <a
              key={tabOption.value}
              href={`/principal?tab=${tabOption.value}`}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap no-underline ${
                tab === tabOption.value
                  ? "border-amber-500 text-amber-600 dark:text-amber-500"
                  : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-700"
              }`}
            >
              {tabOption.label}
            </a>
          ))}
        </div>
      </div>

      <DashboardTabBody
        userId={session.user.id}
        role={session.user.role}
        tab={tab}
      />
    </>
  );
}
