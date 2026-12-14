import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge, { formatStatusText } from "@/components/ui/Badge";
import ProfileEditForm from "./ProfileEditForm";
import AvatarUpload from "@/components/ui/AvatarUpload";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile & Settings - Director" };

export default async function DirectorProfilePage() {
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

  // Build the full name for display: "Dr. Mathias Senyondo"
  const displayName = user.professionalTitle
    ? `${user.professionalTitle} ${user.name}`
    : user.name;

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Profile & Settings" },
        ]}
        className="mb-4"
      />
      
      <PageHeader
        title="Profile & Settings"
        subtitle="Manage your account details"
      />

      <div className="max-w-2xl space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-border p-6">
          <div className="flex items-start gap-4 mb-6 pb-6 border-b border-border">
            <div className="flex-shrink-0">
              <AvatarUpload
                userId={user.id}
                avatarUrl={user.avatarUrl}
                name={displayName}
                size="md"
              />
            </div>
            <div className="pt-1">
              <p className="font-bold text-lg text-gray-900 dark:text-gray-100">{displayName}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                <Badge variant="danger">{formatStatusText(user.role)}</Badge>
              </p>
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

        <div className="bg-white dark:bg-gray-800 rounded-lg border border-border p-6 text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p>Account created: <span className="font-semibold text-gray-900 dark:text-gray-100">{formatDate(user.createdAt)}</span></p>
          <p className="flex items-center gap-2">
            Status: 
            <Badge variant={user.status === "ACTIVE" ? "success" : "danger"}>
              {formatStatusText(user.status)}
            </Badge>
          </p>
        </div>
      </div>
    </div>
  );
}
