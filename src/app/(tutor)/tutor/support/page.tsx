import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import NewTicketForm from "@/app/(dashboard)/dashboard/support/NewTicketForm";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { HelpCircle } from "lucide-react";
export const dynamic = "force-dynamic";

export const metadata = { title: "Support - Teaching Portal" };

function formatStatusText(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default async function TutorSupportPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const tickets = await db.supportTicket.findMany({
    where: { userId: session.user.id },
    include: { _count: { select: { replies: true } } },
    orderBy: { createdAt: "desc" },
  });

  const statusVariant: Record<string, "warning" | "info" | "success" | "neutral"> = {
    OPEN: "warning",
    IN_PROGRESS: "info",
    RESOLVED: "success",
    CLOSED: "neutral",
  };

  return (
    <Container maxWidth="narrow">
      <PageHeader
        title="Support"
        subtitle="Submit a ticket to the IT Admin team and track your requests"
        count={tickets.length}
        countLabel={`${tickets.length} tickets`}
      />

      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-4">New support ticket</h2>
          <NewTicketForm />
        </div>

        {tickets.length > 0 ? (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">My tickets</h2>
            {tickets.map((t) => (
              <Link
                key={t.id}
                href={`/tutor/support/${t.id}`}
                className="flex items-center justify-between gap-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary/40 transition-all px-5 py-4 no-underline"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{t.subject}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(t.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    {" · "}{t._count.replies} {t._count.replies === 1 ? "reply" : "replies"}
                  </p>
                </div>
                <Badge variant={statusVariant[t.status] ?? "neutral"}>
                  {formatStatusText(t.status)}
                </Badge>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<HelpCircle className="w-16 h-16" />}
            title="No tickets yet"
            description="Submit a ticket above if you need help from the IT Admin team"
          />
        )}
      </div>
    </Container>
  );
}
