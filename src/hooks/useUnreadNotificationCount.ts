"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { NOTIFICATION_COUNT_CHANGED_EVENT } from "@/lib/notifications/client";

/**
 * Polls /api/notifications/unread-count every 10 seconds.
 * Returns the unread in-app notification count for the current user.
 */
export function useUnreadNotificationCount() {
  const [count, setCount] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchCount = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications/unread-count", {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Unread notification count failed (${res.status})`);
      const data: { count?: unknown } = await res.json();
      if (typeof data.count !== "number") {
        throw new Error("Unread notification count response was invalid");
      }
      setCount(data.count);
    } catch (error) {
      console.error("Could not refresh unread notification count:", error);
    }
  }, []);

  useEffect(() => {
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void fetchCount();
    };

    fetchCount();
    intervalRef.current = setInterval(fetchCount, 10000);
    window.addEventListener(NOTIFICATION_COUNT_CHANGED_EVENT, fetchCount);
    window.addEventListener("focus", fetchCount);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      window.removeEventListener(NOTIFICATION_COUNT_CHANGED_EVENT, fetchCount);
      window.removeEventListener("focus", fetchCount);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [fetchCount]);

  return count;
}
