"use client";

import { useState } from "react";
import { Bell, CheckCircle2, Eye, Filter } from "lucide-react";
import { notifyNotificationCountChanged } from "@/lib/notifications/client";
import NotificationModal from "./NotificationModal";

export interface UnifiedNotification {
  id: string;
  type: string;
  subject: string | null;
  body: string;
  readAt: string | null;
  createdAt: string;
  metadata?: Record<string, unknown> | null;
}

interface UnifiedNotificationInboxProps {
  initialNotifications: UnifiedNotification[];
  initialUnreadCount: number;
}

// Type metadata with icons and categories
const TYPE_CONFIG: Record<string, { icon: string; color: string; label: string }> = {
  ANNOUNCEMENT: { icon: "📢", color: "bg-blue-500", label: "Announcement" },
  COURSE_ANNOUNCEMENT: { icon: "📚", color: "bg-purple-500", label: "Course Announcement" },
  NEW_MESSAGE: { icon: "✉️", color: "bg-green-500", label: "New Message" },
  DIRECT_MESSAGE: { icon: "💬", color: "bg-green-500", label: "Direct Message" },
  CLASS_REMINDER: { icon: "🔔", color: "bg-orange-500", label: "Class Reminder" },
  LIVE_CLASS_STARTED: { icon: "📹", color: "bg-red-500", label: "Class Started" },
  CLASS_CANCELLED: { icon: "🚫", color: "bg-gray-500", label: "Class Cancelled" },
  EXAM_RESULT: { icon: "📋", color: "bg-indigo-500", label: "Exam Result" },
  EXAM_AVAILABLE: { icon: "✏️", color: "bg-indigo-500", label: "Exam Available" },
  PAYMENT_RECEIPT: { icon: "💳", color: "bg-emerald-500", label: "Payment Receipt" },
  PAYMENT_CLAIM_SUBMITTED: { icon: "📨", color: "bg-yellow-500", label: "Payment Claim" },
  APPROVAL_REQUIRED: { icon: "⚠️", color: "bg-amber-500", label: "Approval Required" },
  APPROVAL_FORWARDED: { icon: "➡️", color: "bg-blue-500", label: "Approval Forwarded" },
  APPROVAL_SENT_BACK: { icon: "↩️", color: "bg-orange-500", label: "Approval Sent Back" },
};

export default function UnifiedNotificationInbox({
  initialNotifications,
  initialUnreadCount,
}: UnifiedNotificationInboxProps) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<UnifiedNotification | null>(null);

  const filteredNotifications = showUnreadOnly
    ? notifications.filter((n) => !n.readAt)
    : notifications;

  async function markRead(id: string) {
    setPendingId(id);
    setError("");
    try {
      const response = await fetch("/api/notifications/mark-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not mark notification as read");

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, readAt: new Date().toISOString() }
            : notification
        )
      );
      setUnreadCount(data.unreadCount ?? unreadCount - 1);
      notifyNotificationCountChanged();
    } catch (cause) {
      console.error("Could not mark notification as read:", cause);
      setError(
        cause instanceof Error ? cause.message : "Could not mark notification as read"
      );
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
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not mark notifications as read");

      const readAt = new Date().toISOString();
      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          readAt: notification.readAt ?? readAt,
        }))
      );
      setUnreadCount(0);
      notifyNotificationCountChanged();
    } catch (cause) {
      console.error("Could not mark notifications as read:", cause);
      setError(
        cause instanceof Error ? cause.message : "Could not mark notifications as read"
      );
    } finally {
      setMarkingAll(false);
    }
  }

  function openNotification(notification: UnifiedNotification) {
    setSelectedNotification(notification);
    if (!notification.readAt) {
      markRead(notification.id);
    }
  }

  function getAuthorName(notification: UnifiedNotification): string | null {
    if (notification.metadata?.authorName && typeof notification.metadata.authorName === "string") {
      const role = notification.metadata.authorRole;
      return role && typeof role === "string" 
        ? `${notification.metadata.authorName} (${role.replace(/_/g, " ")})`
        : notification.metadata.authorName;
    }
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Bell className="w-6 h-6 text-primary" />
              </div>
              Notifications
            </h1>
            <p className="text-sm text-gray-500 mt-2 ml-[60px]">
              {unreadCount > 0 ? (
                <>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                    {unreadCount} unread
                  </span>
                  <span className="ml-2">·</span>
                  <span className="ml-2">{notifications.length} total</span>
                </>
              ) : (
                <span className="text-green-600 dark:text-green-400 font-medium">
                  ✓ All caught up! No unread notifications
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowUnreadOnly(!showUnreadOnly)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                showUnreadOnly
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              }`}
            >
              <Filter className="w-4 h-4" />
              {showUnreadOnly ? `Unread (${unreadCount})` : "Show All"}
            </button>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                disabled={markingAll}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" />
                {markingAll ? "Marking..." : "Mark all read"}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-800">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-sm p-16 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <Bell className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {showUnreadOnly ? "No unread notifications" : "No notifications yet"}
          </h2>
          <p className="text-sm text-gray-500">
            {showUnreadOnly
              ? "You're all caught up! Check back later for updates."
              : "Notifications will appear here when you receive them."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => {
            const isUnread = !notification.readAt;
            const config = TYPE_CONFIG[notification.type] || {
              icon: "🔔",
              color: "bg-gray-500",
              label: notification.type.replace(/_/g, " "),
            };
            const author = getAuthorName(notification);

            return (
              <div
                key={notification.id}
                className={`group bg-white dark:bg-gray-900 rounded-2xl border shadow-sm transition-all hover:shadow-md cursor-pointer ${
                  isUnread
                    ? "border-primary/30 bg-primary/5"
                    : "border-border hover:border-primary/20"
                }`}
                onClick={() => openNotification(notification)}
              >
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div
                      className={`w-12 h-12 rounded-xl ${
                        isUnread ? config.color : "bg-gray-100 dark:bg-gray-800"
                      } flex items-center justify-center text-2xl flex-shrink-0 shadow-sm`}
                    >
                      {config.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {/* Type badge and date */}
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="px-2.5 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-full">
                          {config.label}
                        </span>
                        {isUnread && (
                          <span className="px-2.5 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs font-semibold rounded-full">
                            New
                          </span>
                        )}
                        <span className="text-xs text-gray-400">
                          {new Date(notification.createdAt).toLocaleString("en-UG", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      {/* Subject */}
                      {notification.subject && (
                        <h3
                          className={`text-sm font-semibold mb-1 ${
                            isUnread
                              ? "text-gray-900 dark:text-white"
                              : "text-gray-700 dark:text-gray-300"
                          }`}
                        >
                          {notification.subject}
                        </h3>
                      )}

                      {/* Author */}
                      {author && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          From: <span className="font-medium">{author}</span>
                        </p>
                      )}

                      {/* Body preview */}
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {notification.body}
                      </p>

                      {/* View indicator */}
                      <div className="mt-3 flex items-center gap-2 text-primary text-xs font-medium group-hover:underline">
                        <Eye className="w-3.5 h-3.5" />
                        Click to view full message
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      {isUnread ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            markRead(notification.id);
                          }}
                          disabled={pendingId === notification.id || markingAll}
                          className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors disabled:opacity-50"
                        >
                          {pendingId === notification.id ? "Marking..." : "Mark read"}
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Read</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {selectedNotification && (
        <NotificationModal
          isOpen={true}
          onClose={() => setSelectedNotification(null)}
          notification={selectedNotification}
          author={getAuthorName(selectedNotification)}
        />
      )}
    </div>
  );
}
