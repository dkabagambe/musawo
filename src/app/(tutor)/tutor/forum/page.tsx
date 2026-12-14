import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import Link from "next/link";
import { MessageSquare, ArrowLeft, Pin, Lock, Plus, MessageCircle } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { getButtonClasses } from "@/components/ui/Button";
export const dynamic = "force-dynamic";

export const metadata = { title: "Discussion Forum - Teaching Portal" };

function fmtDate(d: Date | string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function TutorForumPage({
  searchParams,
}: {
  searchParams: { classId?: string; groupId?: string; courseId?: string };
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { classId, groupId } = searchParams;

  const courses = await db.course.findMany({
    where: teachingCourseWhere(session.user.id),
    select: { id: true, title: true },
  });

  const courseIds = courses.map((c) => c.id);

  let scopeTitle = "Discussion Forum";
  let scopeSubtitle = "Threads for your courses";
  let backHref: string | null = null;

  if (classId) {
    const lc = await db.liveClass.findFirst({
      where: { id: classId, courseId: { in: courseIds }, tutorId: session.user.id },
      select: { title: true },
    });
    if (lc) {
      scopeTitle = lc.title;
      scopeSubtitle = "Class discussion threads";
      backHref = "/tutor/classes";
    }
  }

  let groupName: string | null = null;
  if (groupId && classId) {
    const grp = await db.classGroup.findFirst({
      where: { id: groupId, liveClassId: classId },
      select: { name: true },
    });
    if (grp) {
      groupName = grp.name;
      scopeTitle = grp.name;
      scopeSubtitle = "Group discussion";
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {};
  if (classId && groupId) {
    where.liveClassId = classId;
    where.groupId = groupId;
  } else if (classId) {
    where.liveClassId = classId;
    where.groupId = null;
  } else {
    where.courseId = courseIds.length ? { in: courseIds } : { equals: "" };
    where.liveClassId = null;
  }

  const threads = await db.forumThread.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: {
      author: { select: { name: true, role: true } },
      course: { select: { title: true } },
      _count: { select: { replies: true } },
    },
  });

  const newHref = classId
    ? `/tutor/forum/new?classId=${classId}${groupId ? `&groupId=${groupId}` : ""}${searchParams.courseId ? `&courseId=${searchParams.courseId}` : ""}`
    : "/tutor/forum/new";

  return (
    <Container>
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary no-underline transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Classes
        </Link>
      )}

      <PageHeader
        title={scopeTitle}
        subtitle={scopeSubtitle}
        count={threads.length}
        countLabel={`${threads.length} threads`}
        actions={
          <Link
            href={newHref}
            className={getButtonClasses({ variant: "primary", size: "medium" }) + " no-underline"}
          >
            <Plus className="w-4 h-4" />
            New thread
          </Link>
        }
      />

      {threads.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="w-16 h-16" />}
          title="No threads yet"
          description="Start a discussion to engage with your students"
          action={
            <Link href={newHref} className={getButtonClasses({ variant: "primary" }) + " no-underline"}>
              Start the first thread
            </Link>
          }
        />
      ) : (
        <div className="space-y-2">
          {threads.map((t) => (
            <Link
              key={t.id}
              href={`/tutor/forum/${t.id}`}
              className="flex items-start gap-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary/40 transition-all px-5 py-4 no-underline"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <MessageCircle className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  {t.pinned && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      <Pin className="w-3 h-3" /> Pinned
                    </span>
                  )}
                  {t.locked && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-400">
                      <Lock className="w-3 h-3" /> Locked
                    </span>
                  )}
                  <h2 className="font-semibold text-gray-900 dark:text-gray-100">{t.title}</h2>
                </div>
                <p className="text-xs text-gray-500">
                  {t.course.title} · {t.author.name} · {t._count.replies} {t._count.replies === 1 ? "reply" : "replies"}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Updated {fmtDate(t.updatedAt)}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0 text-xs font-semibold text-gray-400 self-start mt-1">
                <MessageSquare className="w-3.5 h-3.5" />
                {t._count.replies}
              </div>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
