import { ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
  maxWidth?: "default" | "narrow" | "wide" | "full";
  className?: string;
}

const maxWidthClasses = {
  default: "max-w-full",
  narrow: "max-w-[800px]",
  wide: "max-w-full",
  full: "max-w-full",
};

/**
 * Shared container component with consistent padding.
 * Inside the portal dashboard shell (.portal-content already provides padding
 * and enforces full-width layout), so no max-width is applied by default.
 * Pass maxWidth="narrow" only for intentionally narrow single-column forms.
 */
export default function Container({
  children,
  maxWidth = "default",
  className = "",
}: ContainerProps) {
  return (
    <div className={`${maxWidthClasses[maxWidth]} w-full ${className}`}>
      {children}
    </div>
  );
}
