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
 * Professional typography with consistent hierarchy:
 * - Title: 24px/600 near-black (#1a2332)
 * - Subtitle: 15px/400 readable grey (#596579)
 * Clean spacing, responsive layout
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
    <div className={`flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 ${className}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap mb-1.5">
          <h1 className="page-title m-0">
            {title}
          </h1>
          {(count !== undefined || countLabel) && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium whitespace-nowrap">
              {countLabel || `${count} total`}
            </span>
          )}
        </div>
        {displaySubtitle && (
          <p className="subtitle m-0 max-w-3xl">
            {displaySubtitle}
          </p>
        )}
      </div>
      {displayAction && (
        <div className="flex-shrink-0 flex items-center gap-2 flex-wrap">
          {displayAction}
        </div>
      )}
    </div>
  );
}
