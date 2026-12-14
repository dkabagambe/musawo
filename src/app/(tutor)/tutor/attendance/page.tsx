import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import AttendanceManager from "./AttendanceManager";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
export const dynamic = "force-dynamic";


export const metadata = { title: "Attendance - Teaching Portal" };

export default async function TutorAttendancePage({
  searchParams,
}: {
  searchParams: { classId?: string };
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "attendance.view")) redirect("/403");
  const classes = await db.liveClass.findMany({
    where: { tutorId: session.user.id },
    orderBy: { scheduledAt: "desc" },
    take: 100,
    include: { course: { select: { title: true } } },
  });
  const initialClassId = searchParams.classId ?? classes[0]?.id ?? "";
  return (
    <Container>
      <PageHeader
        title="Attendance and Roll Call"
        subtitle="Mark student attendance and manage class participation"
      />
      <AttendanceManager
        classes={classes.map((c) => ({ id: c.id, courseId: c.courseId, title: c.title, course: c.course.title, scheduledAt: c.scheduledAt.toISOString(), status: c.status }))}
        initialClassId={initialClassId}
        canMark={can(session.user.role, "attendance.take")}
        canAdmit={can(session.user.role, "classes.manage")}
        canExport={can(session.user.role, "attendance.export")}
      />
    </Container>
  );
}
