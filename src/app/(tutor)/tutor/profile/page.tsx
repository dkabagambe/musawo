import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import InstructorProfileForm from "./InstructorProfileForm";
import AvatarUpload from "@/components/ui/AvatarUpload";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
export const dynamic = "force-dynamic";

export const metadata = { title: "My Profile - Teaching Portal" };

export default async function TutorProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [user, courseCount] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true, name: true, email: true, phone: true,
        totpEnabled: true, createdAt: true, status: true,
        avatarUrl: true, bio: true, themePreference: true,
      },
    }),
    db.course.count({ where: teachingCourseWhere(session.user.id) }),
  ]);
  if (!user) redirect("/login");

  return (
    <Container maxWidth="narrow">
      <PageHeader 
        title="My Profile" 
        subtitle="Manage your account details and preferences"
      />

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        {/* Profile identity strip */}
        <div className="flex items-center gap-5 px-6 py-5 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/40">
          <AvatarUpload
            userId={user.id}
            avatarUrl={user.avatarUrl}
            name={user.name}
            size="md"
          />
          <div>
            <p className="font-bold text-lg text-gray-900 dark:text-gray-100">{user.name}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="active">Instructor</Badge>
              <span className="text-xs text-gray-500">
                {courseCount} course{courseCount !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 py-6">
          <InstructorProfileForm
            userId={user.id}
            initialName={user.name ?? ""}
            initialPhone={user.phone ?? ""}
            initialBio={user.bio ?? ""}
            initialTheme={user.themePreference ?? "system"}
            email={user.email ?? ""}
            totpEnabled={user.totpEnabled}
          />
        </div>
      </div>
    </Container>
  );
}
