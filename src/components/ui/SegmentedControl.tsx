"use client";

interface SegmentedControlOption {
  value: string;
  label: string;
}

interface SegmentedControlProps {
  options: SegmentedControlOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function SegmentedControl({
  options,
  value,
  onChange,
  className = "",
}: SegmentedControlProps) {
  return (
    <div
      className={`inline-flex rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden ${className}`}
      role="tablist"
    >
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={`
              px-4 py-2 text-sm font-medium transition-colors
              focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
              ${
                isActive
                  ? "bg-primary text-white"
                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              }
              ${options.indexOf(option) > 0 ? "border-l border-gray-300 dark:border-gray-600" : ""}
            `}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
