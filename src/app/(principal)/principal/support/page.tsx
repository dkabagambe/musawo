import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import SupportDesk from "./SupportDesk";
import AllTicketsView from "./AllTicketsView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Support - Principal" };

interface Props {
  searchParams: { tab?: string };
}

export default async function PrincipalSupportPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "support.view")) redirect("/403");

  const tab = searchParams.tab ?? "all-tickets";

  // Fetch all institution tickets for Principal view
  const allTickets = tab === "all-tickets" ? await db.supportTicket.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: { select: { name: true, email: true } },
      assignee: { select: { name: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        include: {
          author: { select: { name: true } },
        },
      },
    },
  }) : [];

  const TABS = [
    { value: "all-tickets", label: "All Tickets" },
    { value: "my-tickets", label: "My Tickets" },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Operations", href: "/principal" },
          { label: "Support" },
        ]}
        className="mb-4"
      />
      
      <PageHeader
        title="Support"
        subtitle="View all institutional support tickets, comment, and escalate to IT Admin"
        count={allTickets.length}
      />

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={`/principal/support?tab=${t.value}`}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap no-underline ${
              tab === t.value
                ? "border-primary text-primary"
                : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-700"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tab === "all-tickets" && (
        <AllTicketsView tickets={allTickets.map((t) => ({
          ...t,
          createdAt: t.createdAt.toISOString(),
          assignedTo: t.assignee ? { name: t.assignee.name } : null,
          replies: t.replies.map((r) => ({
            ...r,
            createdAt: r.createdAt.toISOString(),
            author: { name: r.author.name },
          })),
        }))} />
      )}

      {tab === "my-tickets" && <SupportDesk />}
    </div>
  );
}
