"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

/**
 * Theme provider wrapper for authenticated areas only.
 * Public pages will always use the default light theme.
 */
export function AuthenticatedThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="mtc-theme"
    >
      {children}
    </ThemeProvider>
  );
}
