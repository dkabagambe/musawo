"use client";

export const NOTIFICATION_COUNT_CHANGED_EVENT =
  "musawo:notification-count-changed";

export function notifyNotificationCountChanged() {
  window.dispatchEvent(new Event(NOTIFICATION_COUNT_CHANGED_EVENT));
}
