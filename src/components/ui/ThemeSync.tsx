"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

/**
 * ThemeSync
 *
 * Applies the user's DB-stored theme preference (light, dark, or system)
 * to next-themes on mount and keeps it synced. This makes the database 
 * the source of truth so the chosen theme follows the user across devices,
 * logout/login and server restarts.
 *
 * Place once inside the dashboard layout. Because Next.js keeps the layout
 * mounted across page navigations, this effect runs only on first load.
 */
export function ThemeSync({ initialTheme }: { initialTheme: string }) {
  const { setTheme, theme } = useTheme();

  useEffect(() => {
    const dbTheme = initialTheme || "system";
    // Only update if the current theme differs from DB theme
    if (theme !== dbTheme) {
      setTheme(dbTheme);
    }
  }, [initialTheme, setTheme, theme]);

  return null;
}
