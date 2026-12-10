import { ReactNode } from "react";

type BadgeVariant = "active" | "pending" | "rejected" | "completed" | "neutral" | "info" | "warning" | "danger" | "success";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  active: "bg-primary/10 text-primary border-primary/20",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  rejected: "bg-red-50 text-red-800 border-red-200",
  completed: "bg-green-50 text-green-800 border-green-200",
  success: "bg-green-50 text-green-800 border-green-200",
  neutral: "bg-gray-100 text-gray-700 border-gray-200",
  info: "bg-blue-50 text-blue-800 border-blue-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-red-50 text-red-800 border-red-200",
};

export default function Badge({ variant = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center justify-center
        h-6 px-2.5
        text-xs font-semibold leading-none
        rounded-full border
        whitespace-nowrap
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

// Status badge helper for common status values
export function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = status.toUpperCase();
  
  let variant: BadgeVariant = "neutral";
  
  if (["ACTIVE", "APPROVED", "PAID", "PRESENT"].includes(normalizedStatus)) {
    variant = "active";
  } else if (["PENDING", "PENDING_PAYMENT", "PENDING_APPROVAL", "SUBMITTED"].includes(normalizedStatus)) {
    variant = "pending";
  } else if (["REJECTED", "FAILED", "ABSENT", "SUSPENDED"].includes(normalizedStatus)) {
    variant = "rejected";
  } else if (["COMPLETED", "PASSED"].includes(normalizedStatus)) {
    variant = "completed";
  }
  
  return <Badge variant={variant}>{status.replace(/_/g, " ")}</Badge>;
}
