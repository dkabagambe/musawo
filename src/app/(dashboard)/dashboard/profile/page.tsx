import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import ProfileForm from "./ProfileForm";
import AvatarUpload from "@/components/ui/AvatarUpload";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
export const dynamic = "force-dynamic";

export const metadata = { title: "My Profile" };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [user, enrolment] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        studentNumber: true,
        avatarUrl: true,
        createdAt: true,
        status: true,
        dateOfBirth: true,
        gender: true,
        district: true,
        countryCode: true,
        highestQualification: true,
        professionalTitle: true,
        registrationNumber: true,
        emergencyContact: true,
        bio: true,
        themePreference: true,
      },
    }),
    db.enrolment.findFirst({
      where: {
        userId: session.user.id,
        status: { in: ["ACTIVE", "PARTIALLY_PAID", "PENDING_PAYMENT", "OVERDUE", "COMPLETED"] },
      },
      select: { course: { select: { title: true } } },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  if (!user) redirect("/login");

  const programme = enrolment?.course?.title ?? null;

  return (
    <Container maxWidth="narrow">
      <PageHeader 
        title="My Profile" 
        subtitle="Manage your personal information and preferences"
      />

      {/* User info card */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 mb-6 flex items-start gap-5">
        <div className="flex-shrink-0">
          <AvatarUpload
            userId={user.id}
            avatarUrl={user.avatarUrl}
            name={user.name}
            size="md"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-gray-900 dark:text-gray-100 text-lg">{user.name}</h2>
          {user.studentNumber && (
            <p className="text-xs text-gray-500 font-mono mt-1">{user.studentNumber}</p>
          )}
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="active">Student</Badge>
            <p className="text-xs text-gray-500">
              Member since{" "}
              {new Date(user.createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          {user.status === "DETAILS_DISPUTED" && (
            <p className="text-xs text-red-600 mt-2 font-medium">
              Your details are being reviewed. Contact the Admin if you have not yet done so.
            </p>
          )}
        </div>
      </div>

      <ProfileForm
        user={{
          name: user.name,
          email: user.email ?? "",
          studentNumber: user.studentNumber ?? null,
          registrationNumber: user.registrationNumber ?? null,
          programme,
          phone: user.phone ?? "",
          dateOfBirth: user.dateOfBirth
            ? user.dateOfBirth.toISOString().slice(0, 10)
            : null,
          gender: user.gender,
          district: user.district,
          countryCode: user.countryCode ?? "UG",
          highestQualification: user.highestQualification,
          professionalTitle: user.professionalTitle,
          emergencyContact: user.emergencyContact,
          bio: user.bio ?? "",
          themePreference: user.themePreference ?? "system",
        }}
      />
    </Container>
  );
}
