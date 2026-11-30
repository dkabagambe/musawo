"use client";

import { useState, useEffect } from "react";

/** Height of the banner in px - must match the rendered height. */
export const BANNER_H = 28;

/**
 * Demo banner shown at the top of every page in non-production.
 * No dismiss button (removed per PR3 requirement).
 * Strings are hardcoded - not hidden, fully removed when SHOW_DEMO_BANNER=false.
 */
export default function DemoBannerClient({ label }: { label: string }) {
  return (
    <>
      <style>{`:root { --banner-h: ${BANNER_H}px; }`}</style>
      <div
        role="alert"
        aria-live="polite"
        className="fixed inset-x-0 top-0 w-full bg-amber-500 text-white text-xs font-semibold py-1.5 text-center px-2 flex items-center justify-center"
        style={{ zIndex: 60, height: BANNER_H }}
      >
        <span className="sm:hidden flex-1 text-left">
          Staging demo, not for real use.
        </span>
        <span className="hidden sm:inline flex-1">
          Staging demo environment, not for real use. Data may be reset at any time.
        </span>
      </div>
    </>
  );
}
