/**
 * /admin/payments/import
 *
 * Upload payment receipts (images or PDFs).
 * Admin uploads receipt files for record-keeping.
 */

import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import BulkPaymentImportClient from "./BulkPaymentImportClient";

export const metadata = {
  title: "Upload Receipt - Admin",
};

export const dynamic = "force-dynamic";

export default async function BulkPaymentImportPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "payments.collect"))
    redirect("/403");

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Upload Payment Receipt"
        subtitle="Upload payment receipt images or PDFs for record-keeping"
      />
      <BulkPaymentImportClient adminName={session.user.name} />
    </div>
  );
}
