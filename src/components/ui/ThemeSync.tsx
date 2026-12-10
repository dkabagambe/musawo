"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

/**
 * ThemeSync
 *
 * Applies the user's DB-stored theme preference (light, dark, or system)
 * to next-themes and ensures it persists. This makes the database 
 * the source of truth.
 */
export function ThemeSync({ initialTheme }: { initialTheme: string }) {
  const { setTheme, theme, systemTheme } = useTheme();

  useEffect(() => {
    const dbTheme = initialTheme || "system";
    
    // Force set the theme from database, overriding localStorage
    if (theme !== dbTheme) {
      console.log(`Setting theme from DB: ${dbTheme}, current: ${theme}`);
      setTheme(dbTheme);
    }
    
    // Store in localStorage to persist across navigations
    if (typeof window !== "undefined") {
      localStorage.setItem("mtc-theme", dbTheme);
    }
  }, [initialTheme, setTheme, theme, systemTheme]);

  return null;
}
