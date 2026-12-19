import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import InstructorProfileForm from "./InstructorProfileForm";
import AvatarUpload from "@/components/ui/AvatarUpload";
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
    <div className="profile-page-wrapper">
      <div className="profile-content-container">
        {/* Profile Header Card */}
        <div className="profile-header-card">
          <div className="profile-avatar-section">
            <AvatarUpload
              userId={user.id}
              avatarUrl={user.avatarUrl}
              name={user.name}
              size="xl"
            />
          </div>
          <div className="profile-identity-section">
            <h1 className="profile-name">{user.name}</h1>
            <div className="profile-badge-wrapper">
              <span className="instructor-badge">Instructor</span>
            </div>
            <p className="profile-email">{user.email}</p>
          </div>
        </div>

        {/* Profile Form */}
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
  );
}
