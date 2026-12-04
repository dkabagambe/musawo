"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { notifyNotificationCountChanged } from "@/lib/notifications/client";

export interface InboxNotification {
  id: string;
  type: string;
  subject: string | null;
  body: string;
  readAt: string | null;
  createdAt: string;
}

interface NotificationInboxProps {
  initialNotifications: InboxNotification[];
  initialUnreadCount: number;
  filterHref?: string;
  showUnread?: boolean;
}

interface ReadResponse {
  updated?: unknown;
  unreadCount?: unknown;
  error?: string;
}

export default function NotificationInbox({
  initialNotifications,
  initialUnreadCount,
  filterHref,
  showUnread = false,
}: NotificationInboxProps) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  async function markRead(id: string) {
    setPendingId(id);
    setError("");
    try {
      const response = await fetch("/api/notifications/mark-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data: ReadResponse = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not mark notification as read");
      if (typeof data.unreadCount !== "number") {
        throw new Error("The notification read response was invalid");
      }

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, readAt: new Date().toISOString() }
            : notification,
        ),
      );
      setUnreadCount(data.unreadCount);
      notifyNotificationCountChanged();
    } catch (cause) {
      console.error("Could not mark notification as read:", cause);
      setError(cause instanceof Error ? cause.message : "Could not mark notification as read");
    } finally {
      setPendingId(null);
    }
  }

  async function markAllRead() {
    setMarkingAll(true);
    setError("");
    try {
      const response = await fetch("/api/notifications/mark-all-read", {
        method: "POST",
      });
      const data: ReadResponse = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not mark notifications as read");
      if (typeof data.unreadCount !== "number") {
        throw new Error("The notification read response was invalid");
      }

      const readAt = new Date().toISOString();
      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          readAt: notification.readAt ?? readAt,
        })),
      );
      setUnreadCount(data.unreadCount);
      notifyNotificationCountChanged();
    } catch (cause) {
      console.error("Could not mark notifications as read:", cause);
      setError(cause instanceof Error ? cause.message : "Could not mark notifications as read");
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {filterHref && (
            <Link
              href={showUnread ? filterHref : `${filterHref}?unread=1`}
              className="btn-outline text-sm no-underline"
            >
              {showUnread ? "Show all" : `Unread (${unreadCount})`}
            </Link>
          )}
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              disabled={markingAll}
              className="btn-secondary text-sm disabled:opacity-60"
            >
              {markingAll ? "Marking..." : "Mark all read"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {notifications.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-3xl mb-3" aria-hidden="true">🔔</p>
          <p className="text-gray-500 text-sm">
            {showUnread ? "No unread notifications." : "No notifications yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => {
            const isUnread = !notification.readAt;
            return (
              <div
                key={notification.id}
                className={`card ${isUnread ? "border-l-4 border-l-primary bg-primary/5" : ""}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    {notification.subject && (
                      <p className="font-semibold text-sm">{notification.subject}</p>
                    )}
                    <p className="text-sm text-gray-700 mt-0.5">{notification.body}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(notification.createdAt).toLocaleString("en-UG")}
                    </p>
                  </div>
                  {isUnread ? (
                    <button
                      type="button"
                      onClick={() => void markRead(notification.id)}
                      disabled={pendingId === notification.id || markingAll}
                      className="text-xs font-medium text-primary hover:underline disabled:opacity-60"
                      aria-label="Mark as read"
                    >
                      {pendingId === notification.id ? "Saving..." : "Mark read"}
                    </button>
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-gray-300 flex-shrink-0 mt-0.5" aria-label="Read" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
