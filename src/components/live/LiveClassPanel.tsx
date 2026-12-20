"use client";

import { useEffect, useState, useCallback } from "react";
import { Users, UserCheck, Video, RefreshCw } from "lucide-react";

interface WaitingStudent {
  userId: string;
  name: string;
  studentNumber: string | null;
  admissionRequestedAt: string;
}

interface AdmittedStudent {
  userId: string;
  startMark: string | null;
  joinedAt: string | null;
}

interface LiveClassPanelProps {
  classId: string;
  joinUrl: string;
  onStop: () => void;
}

export default function LiveClassPanel({ classId, joinUrl, onStop }: LiveClassPanelProps) {
  const [waiting, setWaiting] = useState<WaitingStudent[]>([]);
  const [admittedCount, setAdmittedCount] = useState(0);
  const [admitting, setAdmitting] = useState<string | null>(null); // "all" or a userId
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/tutor/attendance?classId=${classId}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setWaiting(data.waiting ?? []);
      // Count students who have been admitted (admittedAt not null)
      const marks: AdmittedStudent[] = data.marks ?? [];
      setAdmittedCount(marks.filter((m) => m.joinedAt !== null || m.startMark !== null).length);
      setLastRefreshed(new Date());
    } catch {
      // silent — keep showing last state
    }
  }, [classId]);

  // Poll every 6 seconds while the class is live
  useEffect(() => {
    void fetchStatus();
    const timer = setInterval(fetchStatus, 6000);
    return () => clearInterval(timer);
  }, [fetchStatus]);

  async function admitStudent(userId: string) {
    setAdmitting(userId);
    try {
      const res = await fetch("/api/tutor/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "admit", classId, studentIds: [userId] }),
      });
      if (res.ok) {
        setWaiting((prev) => prev.filter((s) => s.userId !== userId));
        setAdmittedCount((n) => n + 1);
      }
    } finally {
      setAdmitting(null);
    }
  }

  async function admitAll() {
    setAdmitting("all");
    try {
      const res = await fetch("/api/tutor/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "admit_all", classId }),
      });
      if (res.ok) {
        const data = await res.json();
        setAdmittedCount((n) => n + (data.admitted ?? 0));
        setWaiting([]);
      }
    } finally {
      setAdmitting(null);
    }
  }

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
      {/* ── Live banner ─────────────────────────────────────────── */}
      <div className="live-class-banner bg-red-500 px-5 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="live-class-banner-left flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
          <span className="font-bold text-white text-sm tracking-wide">CLASS IS LIVE</span>
          <span className="text-red-100 text-xs flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {admittedCount} admitted
          </span>
        </div>
        <div className="live-class-banner-buttons flex items-center gap-2">
          <a
            href={`/tutor/attendance?classId=${classId}`}
            className="bg-primary hover:bg-primary/90 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors no-underline flex items-center gap-1"
            title="Take roll call and mark attendance"
          >
            📋 Roll call
          </a>
          <a
            href={joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-red-600 hover:bg-red-50 font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors no-underline flex items-center gap-1"
          >
            <Video className="w-3.5 h-3.5" /> Open room
          </a>
          <button
            onClick={onStop}
            className="bg-red-700 hover:bg-red-800 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors"
          >
            Stop class
          </button>
        </div>
      </div>

      {/* ── Waiting to join ─────────────────────────────────────── */}
      <div className="live-class-body px-5 py-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-red-500" />
            Students waiting to join
            {waiting.length > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {waiting.length}
              </span>
            )}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchStatus}
              className="p-1 rounded-lg text-gray-400 hover:text-primary transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs text-gray-400">
              Updated {lastRefreshed.toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
            </span>
          </div>
        </div>

        {/* Quick tip banner */}
        <div className="quick-tip rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 px-3 py-2.5 text-xs">
          <p className="text-purple-800 dark:text-purple-200">
            <span className="font-bold">💡 Quick tip:</span> Students will appear here automatically when they open the class. 
            Click <span className="font-semibold">"Admit"</span> to let them in, or use <span className="font-semibold">"Admit all"</span> to admit everyone at once.
          </p>
          <p className="text-purple-700 dark:text-purple-300 mt-1.5">
            After admitting, students can join the meeting and mark their attendance. Check the{" "}
            <a href={`/tutor/attendance?classId=${classId}`} className="underline font-semibold hover:text-purple-900 dark:hover:text-purple-100">
              Roll call page
            </a>{" "}
            to see who's present.
          </p>
        </div>

        {waiting.length === 0 ? (
          <p className="live-class-empty text-sm text-gray-400 py-2">
            No students waiting right now. Students will appear here when they request to join.
          </p>
        ) : (
          <>
            <div className="space-y-2">
              {waiting.map((student) => (
                <div
                  key={student.userId}
                  className="flex items-center justify-between gap-3 bg-white dark:bg-gray-800 rounded-xl px-4 py-2.5 border border-red-200 dark:border-red-800"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                      {student.name}
                    </p>
                    {student.studentNumber && (
                      <p className="text-xs text-gray-400">{student.studentNumber}</p>
                    )}
                  </div>
                  <button
                    onClick={() => admitStudent(student.userId)}
                    disabled={admitting !== null}
                    className="flex-shrink-0 bg-primary text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {admitting === student.userId ? "Admitting…" : "Admit"}
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={admitAll}
              disabled={admitting !== null}
              className="w-full bg-primary/10 text-primary hover:bg-primary/20 font-semibold text-sm py-2 rounded-xl transition-colors disabled:opacity-50"
            >
              {admitting === "all" ? "Admitting all…" : `Admit all ${waiting.length} student${waiting.length !== 1 ? "s" : ""}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
