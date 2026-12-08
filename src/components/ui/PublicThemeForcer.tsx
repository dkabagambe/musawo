"use client";

import { useEffect } from "react";

/**
 * PublicThemeForcer
 * 
 * Forces light theme on public pages by removing the dark class
 * that next-themes might have applied from localStorage.
 * 
 * This ensures public marketing pages always render in light mode,
 * even if the user has dark mode enabled in their authenticated dashboard.
 */
export function PublicThemeForcer() {
  useEffect(() => {
    // Force light theme immediately
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
    
    // Watch for any attempts to re-add dark class (shouldn't happen, but be defensive)
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          if (document.documentElement.classList.contains('dark')) {
            document.documentElement.classList.remove('dark');
            document.documentElement.style.colorScheme = 'light';
          }
        }
      });
    });
    
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    
    return () => observer.disconnect();
  }, []);
  
  return null;
}

