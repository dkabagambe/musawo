import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getInitials } from "@/lib/utils/initials";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import ProfileEditForm from "./ProfileEditForm";
import AvatarUpload from "@/components/ui/AvatarUpload";
export const dynamic = "force-dynamic";

export const metadata = { title: "Profile & Settings - Principal" };

export default async function PrincipalProfilePage() {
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

  // Build the full name for display: "Dr. Nankya Shanita" or "Nankya Shanita"
  const displayName = user.professionalTitle
    ? `${user.professionalTitle} ${user.name}`
    : user.name;

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Principal Dashboard", href: "/principal" },
          { label: "Profile & Settings" },
        ]}
      />
      <PageHeader
        title="Profile & Settings"
        subtitle="Manage your account details and preferences"
      />
      
      <div className="max-w-2xl mx-auto px-8 space-y-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="flex items-start gap-4 mb-6 pb-6 border-b border-gray-200 dark:border-gray-800">
            <div className="flex-shrink-0">
              <AvatarUpload userId={user.id} avatarUrl={user.avatarUrl} name={displayName} size="md" />
            </div>
            <div className="pt-1">
              <p className="font-semibold text-lg text-gray-900 dark:text-gray-100">{displayName}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mt-1">Principal</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Initials: {getInitials(user.name)}</p>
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

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p>
            <span className="font-medium">Account created:</span> {new Date(user.createdAt).toLocaleDateString("en-UG", { day: "numeric", month: "short", year: "numeric" })}
          </p>
          <p>
            <span className="font-medium">Status:</span>{" "}
            <span className={`font-semibold ${user.status === "ACTIVE" ? "text-green-600 dark:text-green-500" : "text-red-600 dark:text-red-500"}`}>
              {user.status}
            </span>
          </p>
        </div>
      </div>
    </>
  );
}
