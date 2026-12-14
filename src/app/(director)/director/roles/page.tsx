/**
 * /director/roles - Roles and Permissions page for the Director.
 *
 * Read-only view of the role tree and capability matrix.
 * Access is gated on settings.view (Director always has this).
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import RolesPermissionsView from "@/components/roles/RolesPermissionsView";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";

export const metadata: Metadata = {
  title: "Roles and Permissions - MTC",
};

export default async function DirectorRolesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "approvals.decide")) redirect("/director");

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Roles and Permissions" },
        ]}
        className="mb-4"
      />
      <PageHeader
        title="Roles and Permissions"
        subtitle="Organogram, capability matrix and system access rules"
      />
      <RolesPermissionsView />
    </div>
  );
}
