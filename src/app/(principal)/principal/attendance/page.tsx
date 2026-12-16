import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import AttendanceView from "./AttendanceView";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = { title: "Attendance - Principal" };

interface Props {
  searchParams: {
    view?: string;
    courseId?: string;
    instructorId?: string;
    studentId?: string;
    classId?: string;
  };
}

export default async function PrincipalAttendancePage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view")) redirect("/403");

  const canEdit = can(session.user.role, "students.edit");
  const view = searchParams.view || "by-class";

  // Fetch data based on view
  let data: any = {};

  if (view === "by-class") {
    // Recent completed/live classes with attendance records
    const recentClasses = await db.liveClass.findMany({
      where: {
        status: { in: ["COMPLETED", "LIVE"] },
        attendance: { some: {} },
      },
      orderBy: { scheduledAt: "desc" },
      take: 50,
      include: {
        course: { select: { id: true, title: true } },
        tutor: { select: { id: true, name: true } },
        _count: { select: { attendance: true } },
      },
    });

    const selectedId = searchParams.classId ?? recentClasses[0]?.id ?? null;

    let attendanceRecords: any[] = [];

    if (selectedId) {
      // Get the selected class with course info
      const selectedClass = await db.liveClass.findUnique({
        where: { id: selectedId },
        include: { course: true },
      });

      if (selectedClass) {
        // Get all students enrolled in this course
        const enrolledStudents = await db.enrolment.findMany({
          where: {
            courseId: selectedClass.courseId,
            status: "ACTIVE",
          },
          include: {
            user: { select: { id: true, name: true, studentNumber: true } },
          },
        });

        // Get existing attendance records for this class
        const existingAttendance = await db.attendance.findMany({
          where: { liveClassId: selectedId },
          include: {
            user: { select: { id: true, name: true, studentNumber: true } },
          },
        });

        // Log attendance data for debugging
        if (process.env.NODE_ENV === "development") {
          console.log(`[Principal Attendance] Class: ${selectedId}`);
          console.log(`[Principal Attendance] Total enrolled: ${enrolledStudents.length}`);
          console.log(`[Principal Attendance] Existing records: ${existingAttendance.length}`);
          existingAttendance.forEach((att) => {
            console.log(`  - ${att.user.name}: ${att.markedPresent ? 'PRESENT' : 'ABSENT/NOT PRESENT'} (startMark: ${att.startMark}, endMark: ${att.endMark})`);
          });
        }

        // Create a map of existing attendance by userId
        const attendanceMap = new Map(
          existingAttendance.map((a) => [a.userId, a])
        );

        // Build complete list: enrolled students with their attendance status
        attendanceRecords = enrolledStudents.map((enrolment) => {
          const existing = attendanceMap.get(enrolment.userId);
          if (existing) {
            // Student has an attendance record
            return existing;
          } else {
            // Student doesn't have an attendance record - create a placeholder
            return {
              id: null, // null ID indicates no record exists
              userId: enrolment.userId,
              liveClassId: selectedId,
              markedPresent: false,
              markedAt: null,
              user: enrolment.user,
            };
          }
        });

        // Sort by name
        attendanceRecords.sort((a, b) =>
          a.user.name.localeCompare(b.user.name)
        );
      }
    }

    data = {
      classes: recentClasses,
      selectedClassId: selectedId,
      attendanceRecords,
    };
  } else if (view === "by-course") {
    // Group by course
    const courses = await db.course.findMany({
      where: {
        status: "PUBLISHED",
        liveClasses: { some: { attendance: { some: {} } } },
      },
      select: {
        id: true,
        title: true,
        courseCode: true,
      },
      orderBy: { title: "asc" },
    });

    const selectedCourseId = searchParams.courseId ?? courses[0]?.id ?? null;

    if (selectedCourseId) {
      const attendanceStats = await db.attendance.findMany({
        where: {
          liveClass: { courseId: selectedCourseId },
        },
        include: {
          user: { select: { id: true, name: true, studentNumber: true } },
          liveClass: { select: { id: true, title: true, scheduledAt: true } },
        },
        orderBy: { liveClass: { scheduledAt: "desc" } },
      });

      data = {
        courses,
        selectedCourseId,
        attendanceStats,
      };
    } else {
      data = { courses, selectedCourseId: null, attendanceStats: [] };
    }
  } else if (view === "by-instructor") {
    // Group by instructor
    const instructors = await db.user.findMany({
      where: {
        role: "INSTRUCTOR",
        liveClasses: { some: { attendance: { some: {} } } },
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: { name: "asc" },
    });

    const selectedInstructorId = searchParams.instructorId ?? instructors[0]?.id ?? null;

    if (selectedInstructorId) {
      const attendanceStats = await db.attendance.findMany({
        where: {
          liveClass: { tutorId: selectedInstructorId },
        },
        include: {
          user: { select: { id: true, name: true, studentNumber: true } },
          liveClass: {
            select: {
              id: true,
              title: true,
              scheduledAt: true,
              course: { select: { title: true } },
            },
          },
        },
        orderBy: { liveClass: { scheduledAt: "desc" } },
      });

      data = {
        instructors,
        selectedInstructorId,
        attendanceStats,
      };
    } else {
      data = { instructors, selectedInstructorId: null, attendanceStats: [] };
    }
  } else if (view === "by-student") {
    // Group by student
    const students = await db.user.findMany({
      where: {
        role: "STUDENT",
        attendance: { some: {} },
      },
      select: {
        id: true,
        name: true,
        studentNumber: true,
      },
      orderBy: { name: "asc" },
      take: 100,
    });

    const selectedStudentId = searchParams.studentId ?? students[0]?.id ?? null;

    if (selectedStudentId) {
      const attendanceRecords = await db.attendance.findMany({
        where: { userId: selectedStudentId },
        include: {
          liveClass: {
            select: {
              id: true,
              title: true,
              scheduledAt: true,
              course: { select: { id: true, title: true } },
              tutor: { select: { name: true } },
            },
          },
        },
        orderBy: { liveClass: { scheduledAt: "desc" } },
      });

      // Calculate attendance rate
      const totalClasses = attendanceRecords.length;
      const presentCount = attendanceRecords.filter((a) => a.markedPresent).length;
      const attendanceRate = totalClasses > 0 ? (presentCount / totalClasses) * 100 : 0;

      data = {
        students,
        selectedStudentId,
        attendanceRecords,
        attendanceRate,
      };
    } else {
      data = { students, selectedStudentId: null, attendanceRecords: [], attendanceRate: 0 };
    }
  } else if (view === "low-attendance") {
    // Students below minimum attendance threshold (75%)
    const MINIMUM_ATTENDANCE = 75;
    const MINIMUM_CLASSES = 3;

    // Get all students with attendance records
    const studentsWithAttendance = await db.user.findMany({
      where: {
        role: "STUDENT",
        attendance: { some: {} },
      },
      select: {
        id: true,
        name: true,
        studentNumber: true,
        attendance: {
          select: {
            id: true,
            markedPresent: true,
            liveClass: {
              select: {
                course: { select: { id: true, title: true } },
              },
            },
          },
        },
      },
    });

    // Calculate attendance rates
    const lowAttendanceStudents = studentsWithAttendance
      .map((student) => {
        const totalClasses = student.attendance.length;
        const presentCount = student.attendance.filter((a) => a.markedPresent).length;
        const attendanceRate = totalClasses > 0 ? (presentCount / totalClasses) * 100 : 0;

        return {
          id: student.id,
          name: student.name,
          studentNumber: student.studentNumber,
          totalClasses,
          presentCount,
          absentCount: totalClasses - presentCount,
          attendanceRate,
        };
      })
      .filter((s) => s.totalClasses >= MINIMUM_CLASSES && s.attendanceRate < MINIMUM_ATTENDANCE)
      .sort((a, b) => a.attendanceRate - b.attendanceRate);

    data = {
      lowAttendanceStudents,
      minimumAttendance: MINIMUM_ATTENDANCE,
      minimumClasses: MINIMUM_CLASSES,
    };
  }

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Assessment", href: "/principal" },
          { label: "Attendance" },
        ]}
      />
      <PageHeader
        title="Attendance"
        subtitle="View and manage attendance records across classes"
      />
      <AttendanceView view={view} data={data} canEdit={canEdit} />
    </>
  );
}

