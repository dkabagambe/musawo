import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  count?: number;
  countLabel?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Shared page header component (ST1)
 * H1 bold (700), muted subtitle, count badge beside title, 
 * primary action right aligned, 24px below
 */
export default function PageHeader({
  title,
  subtitle,
  count,
  countLabel,
  action,
  className = "",
}: PageHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-4 mb-6 ${className}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-[28px] leading-tight font-bold text-primary m-0 whitespace-nowrap">
            {title}
          </h1>
          {(count !== undefined || countLabel) && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-[13px] leading-normal font-medium whitespace-nowrap">
              {countLabel || `${count} total`}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-[13px] leading-normal font-medium text-muted mt-2 mb-0">
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <div className="flex-shrink-0">
          {action}
        </div>
      )}
    </div>
  );
}
