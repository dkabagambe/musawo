/**
 * /admin/payments/import
 *
 * Bulk payment import from CSV file.
 * Admin uploads CSV with payment records and system processes them in batch.
 */

import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import BulkPaymentImportClient from "./BulkPaymentImportClient";

export const metadata = {
  title: "Import Payments - Admin",
};

export const dynamic = "force-dynamic";

export default async function BulkPaymentImportPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "payments.collect"))
    redirect("/403");

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Import Payments from CSV"
        subtitle="Upload a CSV file to record multiple student payments at once"
      />
      <BulkPaymentImportClient adminName={session.user.name} />
    </div>
  );
}
