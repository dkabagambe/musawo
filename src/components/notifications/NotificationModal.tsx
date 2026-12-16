"use client";

import { X } from "lucide-react";
import { useEffect } from "react";

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notification: {
    id: string;
    type: string;
    subject: string | null;
    body: string;
    createdAt: string;
    metadata?: Record<string, unknown> | null;
  };
  author?: string | null;
}

export default function NotificationModal({
  isOpen,
  onClose,
  notification,
  author,
}: NotificationModalProps) {
  // Close on ESC key (optional convenience for advanced users)
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const typeLabels: Record<string, string> = {
    ANNOUNCEMENT: "Announcement",
    COURSE_ANNOUNCEMENT: "Course Announcement",
    CLASS_SCHEDULING_OVERLAP: "Class Scheduling Alert",
    PAYMENT_CLAIM_SUBMITTED: "Payment Claim",
    PAYMENT_RECEIPT: "Payment Receipt",
    EXAM_RESULT: "Exam Result",
    NEW_MESSAGE: "New Message",
    DIRECT_MESSAGE: "Direct Message",
    CLASS_REMINDER: "Class Reminder",
    LIVE_CLASS_STARTED: "Class Started",
  };

  const typeLabel = typeLabels[notification.type] || notification.type.replace(/_/g, " ");

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-border">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
                {typeLabel}
              </span>
              <span className="text-xs text-gray-400">
                {new Date(notification.createdAt).toLocaleString("en-UG", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            {notification.subject && (
              <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
                {notification.subject}
              </h2>
            )}
            {author && (
              <p className="text-sm text-gray-500 mt-2">
                From: <span className="font-medium text-gray-700 dark:text-gray-300">{author}</span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <p className="text-base text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
              {notification.body}
            </p>
          </div>

          {/* Metadata section if needed */}
          {notification.metadata && Object.keys(notification.metadata).length > 0 && (
            <div className="mt-6 pt-6 border-t border-border">
              <details className="text-xs text-gray-400">
                <summary className="cursor-pointer hover:text-gray-600">
                  Additional information
                </summary>
                <pre className="mt-2 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg overflow-x-auto">
                  {JSON.stringify(notification.metadata, null, 2)}
                </pre>
              </details>
            </div>
          )}
        </div>

        {/* Footer with prominent Close button */}
        <div className="p-6 border-t border-border bg-gray-50 dark:bg-gray-800/50 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-6 py-3.5 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors shadow-sm text-base"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
