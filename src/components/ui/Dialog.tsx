"use client";

import { ReactNode, useEffect } from "react";
import { X } from "lucide-react";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "danger";
}

export default function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  size = "sm",
  variant = "default",
}: DialogProps) {
  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
  };

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      document.body.classList.add("modal-overlay-open");
    } else {
      document.body.style.overflow = "";
      document.body.classList.remove("modal-overlay-open");
    }
    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("modal-overlay-open");
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Dialog */}
      <div
        className={`relative w-full ${sizeClasses[size]} bg-white dark:bg-gray-900 rounded-2xl shadow-2xl transform transition-all`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-start justify-between gap-3 px-6 py-5 border-b ${
          variant === "danger" 
            ? "border-red-200 dark:border-red-800" 
            : "border-gray-200 dark:border-gray-800"
        }`}>
          <h2 className={`text-xl font-bold flex-1 ${
            variant === "danger"
              ? "text-red-900 dark:text-red-100"
              : "text-gray-900 dark:text-gray-100"
          }`}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className="flex-shrink-0 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-800">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
