"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

/**
 * ThemeSync
 *
 * Syncs the user's database theme preference with next-themes.
 * Each user has their own theme stored in the database (per-user, not shared).
 * Default theme is "light" if no preference is set.
 * 
 * IMPORTANT: Theme is stored ONLY in database, not in localStorage,
 * so each user's theme preference is isolated and doesn't affect others.
 */
export function ThemeSync({ initialTheme }: { initialTheme: string }) {
  const { setTheme } = useTheme();
  const hasSetTheme = useRef(false);

  useEffect(() => {
    // Set theme on mount from user's database preference
    if (!hasSetTheme.current) {
      const userTheme = initialTheme || "light";
      setTheme(userTheme);
      hasSetTheme.current = true;
    }
  }, [initialTheme, setTheme]);

  return null;
}
