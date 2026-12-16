"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useRouter } from "next/navigation";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  // Avoid hydration mismatch — only render after mount
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <span className={`w-10 h-10 inline-block ${className}`} aria-hidden="true" />
    );
  }

  const isDark = resolvedTheme === "dark";

  const handleToggle = async () => {
    const newTheme = isDark ? "light" : "dark";
    
    // Optimistically update UI
    setTheme(newTheme);
    setSaving(true);

    try {
      // Save to database
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themePreference: newTheme }),
      });

      if (!response.ok) {
        // Revert on error
        setTheme(isDark ? "dark" : "light");
        console.error("Failed to save theme preference");
      } else {
        // Refresh to update server components with new theme
        router.refresh();
      }
    } catch (error) {
      // Revert on error
      setTheme(isDark ? "dark" : "light");
      console.error("Error saving theme:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      onClick={handleToggle}
      disabled={saving}
      className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors
        hover:bg-white/10 text-current
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}`}
    >
      {isDark ? (
        <Sun className="w-5 h-5" aria-hidden="true" />
      ) : (
        <Moon className="w-5 h-5" aria-hidden="true" />
      )}
    </button>
  );
}
