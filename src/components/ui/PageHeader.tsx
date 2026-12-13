import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  description?: string;
  count?: number;
  countLabel?: string;
  action?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Shared page header component
 * H1 at 28px/700 (bold), muted subtitle/description
 * Count badge beside title, action buttons right aligned
 */
export default function PageHeader({
  title,
  subtitle,
  description,
  count,
  countLabel,
  action,
  actions,
  className = "",
}: PageHeaderProps) {
  const displayAction = actions || action;
  const displaySubtitle = description || subtitle;
  
  return (
    <div className={`flex items-start justify-between gap-4 mb-6 ${className}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-[28px] leading-tight font-bold text-gray-900 dark:text-gray-100 m-0">
            {title}
          </h1>
          {(count !== undefined || countLabel) && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold whitespace-nowrap">
              {countLabel || `${count} total`}
            </span>
          )}
        </div>
        {displaySubtitle && (
          <p className="text-sm font-normal text-gray-600 dark:text-gray-400 mt-2 mb-0">
            {displaySubtitle}
          </p>
        )}
      </div>
      {displayAction && (
        <div className="flex-shrink-0">
          {displayAction}
        </div>
      )}
    </div>
  );
}
