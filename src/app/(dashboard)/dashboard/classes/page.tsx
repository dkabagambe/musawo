import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import StudentJoinClass from "@/app/(dashboard)/dashboard/timetable/StudentJoinClass";
import PresentationViewer from "@/components/live/PresentationViewer";
import MyGroupCard from "@/components/live/MyGroupCard";
import GroupWorkSubmitCard from "@/components/live/GroupWorkSubmitCard";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { Calendar, Clock, Video } from "lucide-react";
import React from "react";
export const dynamic = "force-dynamic";

export const metadata = { title: "Classes - Student" };

export default async function StudentClassesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const now = new Date();
  
  // Show all classes for the current term (Dec 7, 2026 - Jan 24, 2027)
  const termStart = new Date('2026-12-07');
  const termEnd = new Date('2027-01-24');

  const [liveNow, upcoming] = await Promise.all([
    db.liveClass.findMany({
      where: {
        status: "LIVE",
        deletedAt: null,
        course: { enrolments: { some: { userId: session.user.id, status: { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED"] } } } },
      },
      include: { course: { select: { id: true, title: true } }, tutor: { select: { name: true } } },
      orderBy: { scheduledAt: "desc" }, // Newest first
    }),
    db.liveClass.findMany({
      where: {
        status: { in: ["SCHEDULED", "RESCHEDULED"] },
        deletedAt: null,
        scheduledAt: { 
          gte: now,
          lte: termEnd // Show all future classes in current term
        },
        course: { enrolments: { some: { userId: session.user.id, status: { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED"] } } } },
      },
      orderBy: { scheduledAt: "asc" }, // Earliest first
      include: { course: { select: { id: true, title: true } }, tutor: { select: { name: true } } },
    }),
  ]);

  const attendance = await db.attendance.findMany({
    where: {
      userId: session.user.id,
      liveClassId: { in: [...liveNow, ...upcoming].map((c) => c.id) },
    },
    select: { liveClassId: true, speakStatus: true, canSpeak: true, handRaisedAt: true },
  });
  const attByClass = new Map(attendance.map((a) => [a.liveClassId, a]));

  const PLATFORM_LABEL: Record<string, string> = { google_meet: "Google Meet", zoom: "Zoom", jitsi: "Jitsi" };

  const ClassCard = ({ cls }: { cls: typeof liveNow[0] }) => {
    const att = attByClass.get(cls.id);
    const isLive = cls.status === "LIVE";
    const date = new Date(cls.scheduledAt);
    const isToday = date.toDateString() === new Date().toDateString();
    
    return (
      <React.Fragment>
        <div className={`bg-white dark:bg-gray-900 rounded-xl border p-5 flex flex-col sm:flex-row items-start gap-4 transition-all ${
          isLive 
            ? "border-red-500/40 ring-2 ring-red-500/20" 
            : "border-gray-200 dark:border-gray-800 hover:border-primary/40"
        }`}>
          {/* Date block */}
          <div className={`w-16 h-16 flex-shrink-0 text-center rounded-lg p-2 ${
            isLive ? "bg-red-500" : isToday ? "bg-accent" : "bg-primary"
          }`}>
            <p className="text-[10px] font-bold text-white/80 uppercase leading-none">
              {date.toLocaleDateString("en-US", { month: "short" })}
            </p>
            <p className="text-2xl font-extrabold text-white leading-tight mt-1">{date.getDate()}</p>
            <p className="text-[10px] text-white/70 leading-none mt-1">
              {date.toLocaleDateString("en-US", { weekday: "short" })}
            </p>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 leading-tight">{cls.title}</h3>
              {isLive && (
                <Badge variant="danger">
                  <span className="inline-block w-2 h-2 rounded-full bg-white animate-pulse mr-1" />
                  LIVE
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap mb-2">
              {att?.canSpeak && <Badge variant="success">Mic allowed</Badge>}
              {att?.speakStatus === "REQUESTED" && <Badge variant="warning">Hand raised</Badge>}
              <Badge variant="neutral">
                <Video className="w-3 h-3 mr-1 inline-block" />
                {PLATFORM_LABEL[cls.platform] ?? cls.platform}
              </Badge>
            </div>

            <p className="text-sm text-primary font-medium mb-1">{cls.course.title}</p>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })}
              </span>
              <span>{cls.durationMin} min</span>
              <span>{cls.tutor.name}</span>
            </div>
          </div>

          {/* Join button */}
          <div className="flex-shrink-0 w-full sm:w-auto sm:min-w-[200px]">
            <StudentJoinClass classId={cls.id} isLive={isLive} scheduledAt={cls.scheduledAt.toISOString()} />
          </div>
        </div>
        
        {isLive && (
          <div className="space-y-3 mt-3">
            <PresentationViewer classId={cls.id} />
            <MyGroupCard classId={cls.id} courseId={cls.course?.id ?? ""} />
            <GroupWorkSubmitCard classId={cls.id} userId={session.user.id} />
          </div>
        )}
      </React.Fragment>
    );
  };

  return (
    <Container>
      <PageHeader
        title="Live Classes"
        subtitle="Join your scheduled and live classes"
        count={liveNow.length + upcoming.length}
        countLabel={`${liveNow.length + upcoming.length} total`}
        action={
          <Link href="/dashboard/timetable" className="btn-secondary text-sm no-underline">
            Full timetable
          </Link>
        }
      />

      <div className="space-y-8">
        {liveNow.length > 0 && (
          <section>
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-4">Live Now</h2>
            <div className="space-y-3">
              {liveNow.map((cls) => <ClassCard key={cls.id} cls={cls} />)}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-4">
            Upcoming Classes ({upcoming.length})
          </h2>
          {upcoming.length === 0 ? (
            <EmptyState
              icon={<Calendar className="w-16 h-16" />}
              title="No upcoming classes"
              description="Your next classes will appear here when scheduled"
              action={
                <Link href="/dashboard/timetable" className="btn-primary no-underline">
                  View full timetable
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {upcoming.map((cls) => <ClassCard key={cls.id} cls={cls as typeof liveNow[0]} />)}
            </div>
          )}
        </section>
      </div>
    </Container>
  );
}
