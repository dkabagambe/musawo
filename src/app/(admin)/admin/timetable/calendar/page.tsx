import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import CalendarClient from "./CalendarClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Timetable Calendar - Admin" };

export default async function TimetableCalendarPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view")) redirect("/403");

  // Get classes for the next 60 days
  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 60);

  const classes = await db.liveClass.findMany({
    where: {
      scheduledAt: {
        gte: startDate,
        lte: endDate,
      },
      status: {
        in: ["SCHEDULED", "LIVE", "COMPLETED"],
      },
    },
    orderBy: { scheduledAt: "asc" },
    include: {
      course: {
        select: {
          title: true,
          courseCode: true,
        },
      },
      block: {
        select: {
          title: true,
          order: true,
        },
      },
      tutor: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return (
    <div className="max-w-7xl mx-auto">
      <CalendarClient classes={classes} />
    </div>
  );
}
