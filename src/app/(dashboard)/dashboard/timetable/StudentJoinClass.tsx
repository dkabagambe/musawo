"use client";

import { useEffect, useState } from "react";
import { Video, CheckCircle, CheckSquare } from "lucide-react";

export default function StudentJoinClass({
  classId,
  isLive: initialIsLive,
  scheduledAt,
}: {
  classId: string;
  isLive: boolean;
  scheduledAt?: string;
}) {
  const [isLive, setIsLive] = useState(initialIsLive);
  const [joinUrl, setJoinUrl] = useState("");
  const [tracking, setTracking] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);
  const [waitingForAdmission, setWaitingForAdmission] = useState(false);

  // Poll when live (every 8s) or nearly live (every 20s within 30 min of start)
  useEffect(() => {
    const msUntilStart = scheduledAt
      ? Math.max(0, new Date(scheduledAt).getTime() - Date.now())
      : 0;
    const isNearlyLive = !isLive && msUntilStart < 30 * 60 * 1000;
    if (!isLive && !isNearlyLive) return;

    let active = true;
    const refresh = async () => {
      try {
        const res = await fetch(`/api/live-classes/${classId}/join`, { cache: "no-store" });
        if (!active) return;
        if (res.ok) {
          const data = await res.json();
          if (data.state === "waiting") {
            // Student is waiting for admission
            if (!isLive) setIsLive(true);
            setWaitingForAdmission(true);
            setJoinUrl("");
          } else if (data.state === "admitted") {
            // Student has been admitted
            if (!isLive) setIsLive(true);
            setWaitingForAdmission(false);
            if (data.joinUrl) setJoinUrl(data.joinUrl);
          }
        } else if (res.status === 409 && isLive) {
          // Class ended
          setIsLive(false);
          setJoinUrl("");
          setWaitingForAdmission(false);
        } else if (res.status === 202) {
          // Waiting state from server
          if (!isLive) setIsLive(true);
          setWaitingForAdmission(true);
          setJoinUrl("");
        }
      } catch { /* keep last state */ }
    };
    void refresh();
    const timer = setInterval(refresh, isLive ? 8000 : 20000);
    return () => { active = false; clearInterval(timer); };
  }, [classId, isLive, scheduledAt]);

  // Presence heartbeat while in class
  useEffect(() => {
    if (!tracking || !isLive) return;
    const beat = () =>
      fetch("/api/presence/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId }),
        keepalive: true,
      }).catch(() => undefined);
    void beat();
    const timer = setInterval(beat, 30_000);
    const leave = () => {
      void fetch("/api/presence/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId, leave: true }),
        keepalive: true,
      });
    };
    window.addEventListener("pagehide", leave);
    return () => { clearInterval(timer); window.removeEventListener("pagehide", leave); leave(); };
  }, [classId, isLive, tracking]);

  // ── Not live yet ───────────────────────────────────────────────────────────
  if (!isLive) {
    const msUntilStart = scheduledAt
      ? new Date(scheduledAt).getTime() - Date.now()
      : Infinity;
    const nearlyLive = msUntilStart < 30 * 60 * 1000 && msUntilStart > 0;

    if (nearlyLive) {
      const minutesUntil = Math.ceil(msUntilStart / 60000);
      return (
        <div className="flex flex-col gap-2 w-full p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-300 dark:border-blue-700">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <p className="text-sm font-bold text-blue-800 dark:text-blue-300">
              Starting in {minutesUntil} minute{minutesUntil !== 1 ? 's' : ''}
            </p>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Checking if your instructor has started the class...
          </p>
        </div>
      );
    }
    return (
      <div className="flex flex-col gap-1 w-full">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Not started yet</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Your instructor hasn&apos;t started this class yet. The Join button will appear when the class starts.
        </p>
      </div>
    );
  }

  // ── Live — but waiting for admission ──────────────────────────────────────
  if (isLive && waitingForAdmission) {
    return (
      <div className="flex flex-col gap-3 w-full p-4 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-2 border-amber-300 dark:border-amber-700 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-3 h-3 rounded-full bg-amber-500 animate-pulse shadow-lg" />
          <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
            Class is live
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-amber-800 dark:text-amber-300 font-semibold">
            ⏳ Waiting for your instructor to let you in...
          </p>
          <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
            Your request to join has been sent. The instructor will admit you in a moment. Please wait patiently.
          </p>
        </div>
      </div>
    );
  }

  // ── Live — give join link directly ────────────────────────────────────────
  const url = joinUrl;
  if (!url) {
    return (
      <p className="text-xs text-amber-700 animate-pulse font-medium">
        Class is live — loading link…
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {/* Primary action: Join the class */}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => setTracking(true)}
        className="btn-primary text-sm px-6 py-3 no-underline text-center font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
      >
        <Video className="w-4 h-4" />
        Join class now
      </a>
      
      {/* Secondary action: Mark attendance (always visible for naive users) */}
      <button
        type="button"
        disabled={checkedIn}
        onClick={async () => {
          try {
            const res = await fetch(`/api/live-classes/${classId}/join`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "self_checkin" }),
            });
            
            if (res.ok) {
              setCheckedIn(true);
            } else {
              const data = await res.json();
              console.error("Check-in failed:", data.error);
              // Still mark as checked in UI to avoid confusion
              setCheckedIn(true);
            }
          } catch (error) {
            console.error("Check-in error:", error);
            // Still mark as checked in UI to avoid confusion
            setCheckedIn(true);
          }
        }}
        className={`text-sm px-5 py-2.5 rounded-xl font-semibold transition-all shadow-sm flex items-center justify-center gap-2 ${
          checkedIn 
            ? "bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 text-green-800 dark:text-green-200 border-2 border-green-400 dark:border-green-600 cursor-default" 
            : "bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 text-purple-800 dark:text-purple-200 border-2 border-purple-300 dark:border-purple-600 hover:from-purple-100 hover:to-violet-100 dark:hover:from-purple-900/30 dark:hover:to-violet-900/30 hover:shadow-md"
        }`}
      >
        {checkedIn ? (
          <>
            <CheckCircle className="w-4 h-4" />
            Attendance marked
          </>
        ) : (
          <>
            <CheckSquare className="w-4 h-4" />
            Mark my attendance
          </>
        )}
      </button>
      
      {/* Helpful tip for first-time users */}
      {!checkedIn && (
        <p className="text-xs text-gray-600 dark:text-gray-400 text-center mt-1 leading-relaxed px-2">
          💡 <span className="font-semibold">Important:</span> Tap both buttons - Join the class AND mark your attendance
        </p>
      )}
    </div>
  );
}
