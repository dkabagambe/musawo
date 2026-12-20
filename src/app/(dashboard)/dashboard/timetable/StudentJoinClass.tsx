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
  const [marking, setMarking] = useState(false);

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
            // Set attendance status from API
            if (data.attendanceMarked) setCheckedIn(true);
          } else if (data.state === "admitted") {
            // Student has been admitted
            if (!isLive) setIsLive(true);
            setWaitingForAdmission(false);
            if (data.joinUrl) setJoinUrl(data.joinUrl);
            // Set attendance status from API
            if (data.attendanceMarked) setCheckedIn(true);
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
          // Check response for attendance status
          const data = await res.json();
          if (data.attendanceMarked) setCheckedIn(true);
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
      <div className="flex flex-col gap-3 w-full">
        {/* Mark attendance button - visible in waiting state */}
        <button
          type="button"
          disabled={checkedIn || marking}
          onClick={async () => {
            setMarking(true);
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
                // If already marked or window closed, show as checked in
                if (res.status === 409) setCheckedIn(true);
              }
            } catch (error) {
              console.error("Check-in error:", error);
            } finally {
              setMarking(false);
            }
          }}
          className={`w-full h-11 px-5 rounded-xl font-semibold transition-all shadow-sm flex items-center justify-center gap-2 ${
            checkedIn 
              ? "bg-white dark:bg-gray-800 text-green-700 dark:text-green-400 border-2 border-green-500 dark:border-green-600 cursor-default" 
              : "bg-primary text-white hover:bg-primary/90 active:scale-[0.98]"
          }`}
          style={{ minHeight: '44px' }}
        >
          {marking ? (
            <>
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Marking...
            </>
          ) : checkedIn ? (
            <>
              <CheckCircle className="w-5 h-5" />
              Marked
            </>
          ) : (
            <>
              <CheckSquare className="w-5 h-5" />
              Mark attendance
            </>
          )}
        </button>

        {/* Waiting box */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-2 border-amber-300 dark:border-amber-700 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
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

        {/* Helpful tip */}
        {!checkedIn && (
          <p className="text-xs text-gray-600 dark:text-gray-400 text-center leading-relaxed px-2">
            💡 <span className="font-semibold">Tip:</span> Mark your attendance now while waiting
          </p>
        )}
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
      {/* Mark attendance button - primary action */}
      <button
        type="button"
        disabled={checkedIn || marking}
        onClick={async () => {
          setMarking(true);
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
              // If already marked or window closed, show as checked in
              if (res.status === 409) setCheckedIn(true);
            }
          } catch (error) {
            console.error("Check-in error:", error);
          } finally {
            setMarking(false);
          }
        }}
        className={`w-full h-11 px-5 rounded-xl font-semibold transition-all shadow-sm flex items-center justify-center gap-2 ${
          checkedIn 
            ? "bg-white dark:bg-gray-800 text-green-700 dark:text-green-400 border-2 border-green-500 dark:border-green-600 cursor-default" 
            : "bg-primary text-white hover:bg-primary/90 active:scale-[0.98]"
        }`}
        style={{ minHeight: '44px' }}
      >
        {marking ? (
          <>
            <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Marking...
          </>
        ) : checkedIn ? (
          <>
            <CheckCircle className="w-5 h-5" />
            Marked
          </>
        ) : (
          <>
            <CheckSquare className="w-5 h-5" />
            Mark attendance
          </>
        )}
      </button>

      {/* Join class button - secondary action */}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => setTracking(true)}
        className="w-full h-11 bg-white dark:bg-gray-800 text-primary dark:text-primary border-2 border-primary dark:border-primary px-6 rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 no-underline font-semibold active:scale-[0.98]"
        style={{ minHeight: '44px' }}
      >
        <Video className="w-4 h-4" />
        Join class now
      </a>
      
      {/* Helpful tip for first-time users */}
      {!checkedIn && (
        <p className="text-xs text-gray-600 dark:text-gray-400 text-center mt-1 leading-relaxed px-2">
          💡 <span className="font-semibold">Important:</span> Tap both buttons - Mark attendance AND join the class
        </p>
      )}
    </div>
  );
}
