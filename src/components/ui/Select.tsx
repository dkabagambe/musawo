import { SelectHTMLAttributes, forwardRef } from "react";

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> {
  error?: string;
  fullWidth?: boolean;
  className?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ error, fullWidth = false, className = "", ...props }, ref) => {
    return (
      <div className={fullWidth ? "w-full" : ""}>
        <select
          ref={ref}
          className={`
            h-11 min-h-[44px] px-4
            rounded-control border border-border
            bg-white dark:bg-gray-800
            text-sm text-gray-900 dark:text-gray-100
            focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-colors
            ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/40" : ""}
            ${fullWidth ? "w-full" : ""}
            ${className}
          `.trim().replace(/\s+/g, " ")}
          {...props}
        />
        {error && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";

export default Select;
