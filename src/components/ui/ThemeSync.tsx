"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

/**
 * ThemeSync
 *
 * Syncs the user's database theme preference with next-themes.
 * Each user has their own theme stored in the database.
 * Default theme is "light".
 */
export function ThemeSync({ initialTheme }: { initialTheme: string }) {
  const { setTheme } = useTheme();
  const hasSetTheme = useRef(false);

  useEffect(() => {
    // Only set the theme once on mount
    if (!hasSetTheme.current) {
      const userTheme = initialTheme || "light";
      setTheme(userTheme);
      hasSetTheme.current = true;
    }
  }, [initialTheme, setTheme]);

  return null;
}
