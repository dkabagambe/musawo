import { auth } from "@/lib/auth/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import { ArrowLeft, BookOpen, Calendar, Award } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Instructor Detail - Principal" };

// Cache bust: Dec 9 2026 20:22 UTC - Force fresh Prisma client generation

interface Props {
  params: { id: string };
}

export default async function InstructorDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "staff.view")) redirect("/403");

  const instructor = await db.user.findUnique({
    where: { id: params.id, role: "INSTRUCTOR" },
    include: {
      taughtCourses: {
        select: {
          id: true,
          title: true,
          courseCode: true,
          status: true,
          _count: {
            select: { enrolments: true },
          },
        },
        orderBy: { title: "asc" },
      },
      coTaughtCourses: {
        select: {
          course: {
            select: {
              id: true,
              title: true,
              courseCode: true,
            },
          },
        },
      },
      liveClasses: {
        select: {
          id: true,
          title: true,
          scheduledAt: true,
          status: true,
          durationMin: true,
          course: {
            select: { title: true },
          },
        },
        orderBy: { scheduledAt: "desc" },
        take: 10,
      },
      shortAnswerReviews: {
        select: {
          id: true,
          reviewedAt: true,
        },
      },
    },
  });

  if (!instructor) notFound();

  // Check for pending approval requests
  const pendingChanges = await db.approvalRequest.findMany({
    where: {
      staffUserId: instructor.id,
      type: "STAFF_ACCOUNT_ROLE_CHANGE",
      status: { in: ["SUBMITTED", "IN_REVIEW"] },
    },
    orderBy: { createdAt: "desc" },
    take: 1,
  });

  const STATUS_BADGE: Record<string, string> = {
    ACTIVE: "badge-success",
    SUSPENDED: "badge-danger",
    PENDING_VERIFICATION: "badge-warning",
  };

  const upcomingClasses = instructor.liveClasses.filter(
    (c) => c.status === "SCHEDULED" && new Date(c.scheduledAt) > new Date()
  );

  const pastClasses = instructor.liveClasses.filter(
    (c) => c.status === "COMPLETED" || new Date(c.scheduledAt) < new Date()
  );

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/principal/instructors"
        className="inline-flex items-center gap-1 text-sm text-primary hover:text-accent no-underline mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to instructors
      </Link>

      {/* Header */}
      <div className="card mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl flex-shrink-0">
              {instructor.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{instructor.name}</h1>
              <p className="text-sm text-gray-500">{instructor.email ?? "-"}</p>
              {instructor.professionalTitle && (
                <p className="text-sm text-gray-600 mt-1">
                  {instructor.professionalTitle}
                  {instructor.registrationNumber && ` • ${instructor.registrationNumber}`}
                </p>
              )}
            </div>
          </div>
          <span className={`badge ${STATUS_BADGE[instructor.status] ?? "badge-info"}`}>
            {instructor.status}
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-4 text-sm mb-4">
          <div>
            <p className="text-gray-500">Phone</p>
            <p className="font-medium">{instructor.phone ?? "-"}</p>
          </div>
          <div>
            <p className="text-gray-500">Date of Birth</p>
            <p className="font-medium">
              {instructor.dateOfBirth
                ? new Date(instructor.dateOfBirth).toLocaleDateString()
                : "-"}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Gender</p>
            <p className="font-medium">{instructor.gender ?? "-"}</p>
          </div>
        </div>

        {pendingChanges.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
            <p className="text-sm text-yellow-800">
              <strong>Pending Changes:</strong> There are pending changes awaiting Director approval.
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <Link
            href={`/principal/instructors/${instructor.id}/edit`}
            className="btn-primary text-sm no-underline"
          >
            Edit & Assign Courses
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="card bg-blue-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-900">
                {instructor.taughtCourses.length + instructor.coTaughtCourses.length}
              </p>
              <p className="text-xs text-blue-700">Courses Assigned</p>
            </div>
          </div>
        </div>

        <div className="card bg-green-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-900">{upcomingClasses.length}</p>
              <p className="text-xs text-green-700">Upcoming Classes</p>
            </div>
          </div>
        </div>

        <div className="card bg-purple-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-900">
                {instructor.shortAnswerReviews.length}
              </p>
              <p className="text-xs text-purple-700">Reviews Completed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Courses */}
      <div className="card mb-6">
        <h2 className="text-lg font-bold mb-4">Main Courses (Lead Tutor)</h2>
        {instructor.taughtCourses.length === 0 ? (
          <p className="text-sm text-gray-400">No courses assigned as lead tutor</p>
        ) : (
          <div className="space-y-3">
            {instructor.taughtCourses.map((c) => (
              <div key={c.id} className="border-b border-border pb-3 last:border-0">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-sm">
                      {c.title} ({c.courseCode})
                    </p>
                    <p className="text-xs text-gray-500">
                      {c._count.enrolments} student{c._count.enrolments !== 1 ? "s" : ""} enrolled
                    </p>
                  </div>
                  <span
                    className={`badge text-xs ${
                      c.status === "PUBLISHED" ? "badge-success" : "badge-warning"
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Co-taught Courses */}
      {instructor.coTaughtCourses.length > 0 && (
        <div className="card mb-6">
          <h2 className="text-lg font-bold mb-4">Co-taught Courses</h2>
          <div className="space-y-2">
            {instructor.coTaughtCourses.map((ct) => (
              <div key={ct.course.id} className="text-sm">
                {ct.course.title} ({ct.course.courseCode})
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Classes */}
      {upcomingClasses.length > 0 && (
        <div className="card mb-6">
          <h2 className="text-lg font-bold mb-4">Upcoming Classes</h2>
          <div className="space-y-3">
            {upcomingClasses.map((c) => (
              <div key={c.id} className="border-b border-border pb-3 last:border-0">
                <p className="font-medium text-sm">{c.title}</p>
                <p className="text-xs text-gray-500">
                  {c.course.title} •{" "}
                  {new Date(c.scheduledAt).toLocaleString("en-UG", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}{" "}
                  • {c.durationMin} min
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past Classes */}
      {pastClasses.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Recent Classes</h2>
          <div className="space-y-2">
            {pastClasses.slice(0, 5).map((c) => (
              <div key={c.id} className="text-sm flex justify-between">
                <span>{c.title}</span>
                <span className="text-gray-500">
                  {new Date(c.scheduledAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
