"use client";

import { ReactNode } from "react";
import Button from "./Button";
import { Search } from "lucide-react";

interface SearchBarProps {
  name?: string;
  defaultValue?: string;
  placeholder?: string;
  onClear?: () => void;
  clearHref?: string;
  submitLabel?: string;
  showClear?: boolean;
  className?: string;
}

/**
 * SearchBar component (ST2)
 * Search field and Search button on one row with equal gaps and heights (44px)
 * Consistent borders, focus ring (2px teal with 2px offset)
 */
export default function SearchBar({
  name = "q",
  defaultValue = "",
  placeholder = "Search...",
  onClear,
  clearHref,
  submitLabel = "Search",
  showClear = false,
  className = "",
}: SearchBarProps) {
  return (
    <form method="GET" className={`flex gap-3 items-center ${className}`}>
      <div className="relative flex-1 max-w-md">
        <input
          name={name}
          type="search"
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="w-full h-11 min-h-[44px] pl-10 pr-4 text-[15px] bg-white border border-border rounded-[8px] transition-all duration-150 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:border-primary"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      </div>
      <Button type="submit" variant="secondary" size="medium">
        {submitLabel}
      </Button>
      {showClear && clearHref && (
        <a
          href={clearHref}
          className="inline-flex items-center justify-center h-11 min-h-[44px] px-4 text-[14px] font-semibold text-primary hover:bg-primary/10 rounded-[8px] transition-all duration-150 no-underline"
        >
          Clear
        </a>
      )}
    </form>
  );
}
