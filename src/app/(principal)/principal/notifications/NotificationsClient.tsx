"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Notification = {
  id: string;
  type: string;
  subject: string | null;
  body: string;
  createdAt: Date;
  readAt: Date | null;
};

const TYPE_ICON: Record<string, string> = {
  APPROVAL_NEEDED: "📋",
  APPROVAL_APPROVED: "✅",
  APPROVAL_REJECTED: "❌",
  MARKS_CHANGE: "📝",
  CLASS_REMINDER: "📅",
  SYSTEM_ALERT: "⚠️",
  ANNOUNCEMENT: "📢",
  STAFF_INVITE: "👤",
  DIRECT_MESSAGE: "✉️",
  PAYMENT: "💰",
};

export default function NotificationsClient({
  initialNotifications,
  initialUnreadCount,
}: {
  initialNotifications: Notification[];
  initialUnreadCount: number;
}) {
  const router = useRouter();
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [marking, setMarking] = useState(false);

  async function markAllRead() {
    if (marking) return;
    setMarking(true);
    try {
      const res = await fetch("/api/notifications/mark-all-read", {
        method: "POST",
      });
      if (res.ok) {
        // Update UI immediately
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, readAt: n.readAt || new Date() }))
        );
        setUnreadCount(0);
        // Refresh server data
        router.refresh();
      }
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
    } finally {
      setMarking(false);
    }
  }

  async function markOneRead(id: string) {
    try {
      const res = await fetch("/api/notifications/mark-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, readAt: new Date() } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
        router.refresh();
      }
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">Notifications</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            disabled={marking}
            className="btn-outline text-sm"
          >
            {marking ? "Marking..." : "Mark all read"}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="card py-16 text-center">
          <p className="text-3xl mb-3">🔔</p>
          <p className="text-gray-400 text-sm">No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`card flex items-start gap-4 ${
                !n.readAt ? "border-primary/20 bg-primary/5" : ""
              }`}
            >
              <span className="text-xl flex-shrink-0 mt-0.5" aria-hidden="true">
                {TYPE_ICON[n.type] ?? "🔔"}
              </span>
              <div className="flex-1 min-w-0">
                {n.subject && (
                  <p className="font-semibold text-sm text-primary">{n.subject}</p>
                )}
                <p className="text-sm text-gray-700 mt-0.5">{n.body}</p>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-gray-400">
                    {new Date(n.createdAt).toLocaleString("en-UG")}
                    {!n.readAt && (
                      <span className="ml-2 font-semibold text-primary">New</span>
                    )}
                  </p>
                  {!n.readAt && (
                    <button
                      onClick={() => markOneRead(n.id)}
                      className="text-xs text-primary hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
