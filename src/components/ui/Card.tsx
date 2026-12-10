import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
  footer?: ReactNode;
  className?: string;
  noPadding?: boolean;
}

/**
 * Shared card component with consistent styling
 * - 24px padding
 * - 10px border radius
 * - Optional title (16px/700)
 * - Optional header action (right-aligned)
 * - Optional footer
 */
export default function Card({
  children,
  title,
  subtitle,
  headerAction,
  footer,
  className = "",
  noPadding = false,
}: CardProps) {
  return (
    <div className={`bg-white rounded-card border border-border ${!noPadding ? "p-6" : ""} ${className}`}>
      {(title || headerAction) && (
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex-1 min-w-0">
            {title && (
              <h3 className="text-widget-title font-bold text-gray-900 m-0">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-small text-gray-500 mt-1 mb-0">
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && (
            <div className="flex-shrink-0">
              {headerAction}
            </div>
          )}
        </div>
      )}
      {children}
      {footer && (
        <div className="mt-6 pt-6 border-t border-border">
          {footer}
        </div>
      )}
    </div>
  );
}
