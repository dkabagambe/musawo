/**
 * /admin/payments/proofs
 * 
 * Simplified: Redirect to the payment recording form
 * No complicated upload/approval workflows for small system
 */

import { redirect } from "next/navigation";

export const metadata = { title: "Record Payment - Admin" };

export default function AdminPaymentProofsPage() {
  // Simple redirect to the payment recording form
  redirect("/admin/payments/record");
}
