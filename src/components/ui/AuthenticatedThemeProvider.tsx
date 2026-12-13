"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

/**
 * Theme provider wrapper for authenticated areas only.
 * - Default theme is "light" for all users
 * - Each user's theme preference is stored in the database
 * - localStorage is NOT used to avoid cross-user contamination
 */
export function AuthenticatedThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
      enableColorScheme={false}
    >
      {children}
    </ThemeProvider>
  );
}
