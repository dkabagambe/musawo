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
    <div className="live-class-panel">
      {/* ── Live banner ─────────────────────────────────────────── */}
      <div className="live-class-banner">
        <div className="live-class-banner-left">
          <span className="live-class-banner-pulse" />
          <span className="live-class-banner-label">CLASS IS LIVE</span>
          <span className="live-class-banner-count">
            <Users className="w-3.5 h-3.5" />
            {admittedCount} admitted
          </span>
        </div>
        <div className="live-class-banner-buttons">
          <a
            href={`/tutor/attendance?classId=${classId}`}
            title="Take roll call and mark attendance"
          >
            📋 Roll call
          </a>
          <a
            href={joinUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Video className="w-3.5 h-3.5" /> Open room
          </a>
          <button onClick={onStop}>
            Stop class
          </button>
        </div>
      </div>

      {/* ── Waiting to join ─────────────────────────────────────── */}
      <div className="live-class-body">
        <div>
          <h3>
            <UserCheck className="w-4 h-4" />
            Students waiting to join
            {waiting.length > 0 && (
              <span>
                {waiting.length}
              </span>
            )}
          </h3>
          <div>
            <button
              onClick={fetchStatus}
              title="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <span>
              Updated {lastRefreshed.toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
            </span>
          </div>
        </div>

        {/* Quick tip banner */}
        <div className="quick-tip">
          <p>
            <strong>💡 Quick tip:</strong> Students will appear here automatically when they open the class. 
            Click <strong>"Admit"</strong> to let them in, or use <strong>"Admit all"</strong> to admit everyone at once.
          </p>
          <p>
            After admitting, students can join the meeting and mark their attendance. Check the{" "}
            <a href={`/tutor/attendance?classId=${classId}`}>
              Roll call page
            </a>{" "}
            to see who's present.
          </p>
        </div>

        {waiting.length === 0 ? (
          <p className="live-class-empty">
            No students waiting right now. Students will appear here when they request to join.
          </p>
        ) : (
          <>
            <div className="space-y-2">
              {waiting.map((student) => (
                <div key={student.userId}>
                  <div>
                    <p>
                      {student.name}
                    </p>
                    {student.studentNumber && (
                      <p>{student.studentNumber}</p>
                    )}
                  </div>
                  <button
                    onClick={() => admitStudent(student.userId)}
                    disabled={admitting !== null}
                  >
                    {admitting === student.userId ? "Admitting…" : "Admit"}
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={admitAll}
              disabled={admitting !== null}
            >
              {admitting === "all" ? "Admitting all…" : `Admit all ${waiting.length} student${waiting.length !== 1 ? "s" : ""}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
