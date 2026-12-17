import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import ProfileEditForm from "./ProfileEditForm";
import AvatarUpload from "@/components/ui/AvatarUpload";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = { title: "Profile & Settings - Admin" };

export default async function AdminProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      professionalTitle: true,
      email: true,
      phone: true,
      createdAt: true,
      role: true,
      status: true,
      avatarUrl: true,
      themePreference: true,
    },
  });
  if (!user) redirect("/login");

  // Build the full name for display
  const displayName = user.professionalTitle
    ? `${user.professionalTitle} ${user.name}`
    : user.name;

  return (
    <div className="p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[14px] text-portal-muted hover:text-portal-sidebar mb-3 no-underline transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to dashboard
          </Link>
          <h1 className="text-2xl font-semibold text-portal-text mb-2">Profile &amp; Settings</h1>
          <p className="text-[14px] text-portal-muted">Manage your account details</p>
        </div>

        <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-6 pb-6 border-b border-portal-card-border">
            <div className="flex-shrink-0">
              <AvatarUpload
                userId={user.id}
                avatarUrl={user.avatarUrl}
                name={displayName}
                size="md"
              />
            </div>
            <div className="pt-1">
              <p className="font-semibold text-lg text-portal-text">{displayName}</p>
              <p className="text-xs text-portal-muted uppercase tracking-wide">Admin</p>
            </div>
          </div>

          <ProfileEditForm
            userId={user.id}
            currentName={user.name}
            initialProfessionalTitle={user.professionalTitle ?? ""}
            initialPhone={user.phone ?? ""}
            email={user.email ?? ""}
            initialTheme={user.themePreference ?? "system"}
          />
        </div>

        <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6 text-[14px] text-portal-muted space-y-1">
          <p>Account created: {new Date(user.createdAt).toLocaleDateString("en-UG")}</p>
          <p>
            Status:{" "}
            <span
              className={`font-semibold ${
                user.status === "ACTIVE" ? "text-green-600" : "text-red-600"
              }`}
            >
              {user.status}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
