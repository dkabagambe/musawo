"use client";

import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import ITAdminSidebar from "./ITAdminSidebar";

interface ITAdminShellProps {
  children: React.ReactNode;
  userName: string;
  userAvatarUrl?: string | null;
}

export default function ITAdminShell({ children, userName, userAvatarUrl }: ITAdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileMenuOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <ITAdminSidebar
        userName={userName}
        userAvatarUrl={userAvatarUrl}
        mobileOpen={mobileMenuOpen}
        onMobileClose={closeMobileMenu}
      />
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-gray-950/50 md:hidden"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-20 flex h-14 shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-4 dark:border-gray-700 dark:bg-gray-800 md:hidden">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="it-admin-sidebar"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">Musawo LMS</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">IT Admin</div>
          </div>
        </header>
        <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
