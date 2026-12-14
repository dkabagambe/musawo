import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { getStorageUsageSummary } from "@/lib/storage/retention";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import StorageDashboard from "@/components/storage/StorageDashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Storage - Director" };

export default async function DirectorStoragePage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "storage.view")) {
    redirect("/403");
  }

  let serialisedJobs: Array<{
    id: string;
    intakeLabel: string;
    status: string;
    totalSizeBytes: number;
    itemCount: number;
    confirmedAt: string | null;
    executeAfter: string | null;
    executedAt: string | null;
    createdAt: string;
    confirmedByName: string | null;
  }> = [];

  try {
    const [usage, jobs] = await Promise.all([
      getStorageUsageSummary(),
      db.$queryRaw<
        Array<{
          id: string;
          intakeLabel: string;
          status: string;
          totalSizeBytes: bigint;
          itemCount: number;
          confirmedAt: Date | null;
          executeAfter: Date | null;
          executedAt: Date | null;
          createdAt: Date;
          confirmedByName: string | null;
        }>
      >`
        SELECT
          j.id,
          j."intakeLabel",
          j.status,
          j."totalSizeBytes",
          jsonb_array_length(j."itemsJson") AS "itemCount",
          j."confirmedAt",
          j."executeAfter",
          j."executedAt",
          j."createdAt",
          j."confirmedBy" AS "confirmedByName"
        FROM storage_cleanup_jobs j
        ORDER BY j."createdAt" DESC
        LIMIT 50
      `,
    ]);

    const usageData = usage;
    serialisedJobs = jobs.map((j) => ({
      ...j,
      totalSizeBytes: Number(j.totalSizeBytes),
      confirmedAt:    j.confirmedAt?.toISOString() ?? null,
      executeAfter:   j.executeAfter?.toISOString() ?? null,
      executedAt:     j.executedAt?.toISOString() ?? null,
      createdAt:      j.createdAt.toISOString(),
    }));

    return (
      <div className="max-w-[1200px] mx-auto px-8 py-6">
        <Breadcrumb
          items={[
            { label: "Overview", href: "/director" },
            { label: "Storage" },
          ]}
          className="mb-4"
        />
        
        <PageHeader
          title="Storage"
          subtitle="Read-only view of platform storage and cleanup jobs. The Principal confirms cleanup; you are notified when a new job is created."
        />

        <StorageDashboard
          usage={usageData}
          jobs={serialisedJobs}
          canManage={false}
        />
      </div>
    );
  } catch {
    // storage_cleanup_jobs table not yet migrated or DB error
    const usage = await getStorageUsageSummary().catch(() => null);

    return (
      <div className="max-w-[1200px] mx-auto px-8 py-6">
        <Breadcrumb
          items={[
            { label: "Overview", href: "/director" },
            { label: "Storage" },
          ]}
          className="mb-4"
        />
        
        <PageHeader
          title="Storage"
          subtitle="Read-only view of platform storage and cleanup jobs. The Principal confirms cleanup; you are notified when a new job is created."
        />

        {usage ? (
          <StorageDashboard usage={usage} jobs={[]} canManage={false} />
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-border text-center py-16 px-6">
            <p className="text-5xl mb-4" aria-hidden="true">🗄️</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Storage data unavailable</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              The storage cleanup table has not been migrated yet. Run{" "}
              <code className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                prisma migrate deploy
              </code>{" "}
              to enable this feature.
            </p>
          </div>
        )}
      </div>
    );
  }
}
