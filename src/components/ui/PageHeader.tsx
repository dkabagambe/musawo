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
 * Clean, professional header with portal design tokens
 * H1 with semibold weight, muted subtitle/description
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
    <div className={`flex items-start justify-between gap-5 mb-8 ${className}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap mb-2">
          <h1 className="text-2xl leading-tight font-semibold text-portal-text m-0">
            {title}
          </h1>
          {(count !== undefined || countLabel) && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-portal-primary-light text-portal-sidebar text-xs font-semibold whitespace-nowrap">
              {countLabel || `${count} total`}
            </span>
          )}
        </div>
        {displaySubtitle && (
          <p className="text-sm font-normal text-portal-muted mt-0 mb-0">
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
