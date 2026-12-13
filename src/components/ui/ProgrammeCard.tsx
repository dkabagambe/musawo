import Link from "next/link";
import Badge from "./Badge";
import { getButtonClasses } from "./Button";
import { BookOpen, GraduationCap, Calendar, DollarSign } from "lucide-react";

interface ProgrammeCardProps {
  title: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  description?: string | null;
  tutor?: string;
  enrolled?: number;
  intakeLabel?: string;
  fee?: number;
  href: string;
  courseCode?: string | null;
}

/**
 * Programme/Course Card
 * - Equal height cards with consistent spacing
 * - Status pill above title for full-width titles
 * - Title at 18px/700 (bold)
 * - Meta block with icons and readable contrast (14px)
 * - Footer with fee (left) and action button (right)
 * - 24px padding, 24px gaps
 */
export default function ProgrammeCard({
  title,
  status,
  description,
  tutor,
  enrolled,
  intakeLabel,
  fee,
  href,
  courseCode,
}: ProgrammeCardProps) {
  const statusVariant = 
    status === "PUBLISHED" ? "success" : 
    status === "DRAFT" ? "warning" : 
    "danger";

  return (
    <div className="card flex flex-col h-full p-6 gap-6">
      {/* Status pill */}
      <div className="flex justify-end">
        <Badge variant={statusVariant} className="text-xs">
          {status === "PUBLISHED" ? "Published" : status === "DRAFT" ? "Draft" : "Archived"}
        </Badge>
      </div>

      {/* Title */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 leading-tight">
          {title}
        </h3>
        {courseCode && (
          <p className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-1">
            {courseCode}
          </p>
        )}
      </div>

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2">
          {description}
        </p>
      )}

      {/* Meta information with icons */}
      <div className="flex-1 space-y-3">
        {tutor && (
          <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <GraduationCap className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
            <span>{tutor}</span>
          </div>
        )}
        
        {enrolled !== undefined && (
          <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <BookOpen className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
            <span>{enrolled} enrolled</span>
          </div>
        )}
        
        {intakeLabel && (
          <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <Calendar className="w-4 h-4 text-success dark:text-green-400 flex-shrink-0" />
            <span className="font-medium">
              <span className="text-success dark:text-green-400">Open: </span>
              {intakeLabel.replace(/\s+Intake$/i, '')}
            </span>
          </div>
        )}
      </div>

      {/* Footer: Fee and action button */}
      <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
        {fee !== undefined && fee !== null ? (
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              UGX {fee.toLocaleString()}
            </span>
          </div>
        ) : (
          <div /> 
        )}
        
        <Link
          href={href}
          className={getButtonClasses({ variant: "primary", size: "small" })}
        >
          View details
        </Link>
      </div>
    </div>
  );
}
