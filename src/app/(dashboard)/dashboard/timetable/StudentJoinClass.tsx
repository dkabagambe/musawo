"use client";

import { useEffect, useState } from "react";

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
      return (
        <p className="text-xs text-amber-700 animate-pulse font-medium">
          Starting soon — checking…
        </p>
      );
    }
    return (
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-gray-500">Class not started yet</p>
        <p className="text-xs text-gray-400">
          Your instructor hasn&apos;t started this class yet. You&apos;ll be able to
          join as soon as they start it.
        </p>
      </div>
    );
  }

  // ── Live — but waiting for admission ──────────────────────────────────────
  if (isLive && waitingForAdmission) {
    return (
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-amber-700 animate-pulse">
          Class is live — waiting for admission
        </p>
        <p className="text-xs text-gray-500">
          Your instructor will admit you shortly. Please wait...
        </p>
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
    <div className="flex flex-col gap-2">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => setTracking(true)}
        className="btn-primary text-xs px-4 py-2 no-underline"
      >
        Join now
      </a>
      <button
        type="button"
        disabled={checkedIn}
        onClick={async () => {
          const res = await fetch(`/api/live-classes/${classId}/join`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "self_checkin" }),
          });
          if (res.ok) setCheckedIn(true);
        }}
        className="btn-outline text-xs px-3 py-1"
      >
        {checkedIn ? "Checked in ✓" : "Mark attendance"}
      </button>
    </div>
  );
}
