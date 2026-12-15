import { ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
  maxWidth?: "default" | "narrow" | "wide" | "full";
  className?: string;
}

const maxWidthClasses = {
  default: "max-w-[1200px]",
  narrow: "max-w-[800px]",
  wide: "max-w-[1400px]",
  full: "max-w-full",
};

const paddingClasses = {
  default: "px-6",
  narrow: "px-6",
  wide: "px-6",
  full: "", // No padding for full width
};

/**
 * Shared container component with consistent max-width and padding
 * - Default: 1200px max-width
 * - Equal side padding
 * - Centered with mx-auto
 */
export default function Container({
  children,
  maxWidth = "default",
  className = "",
}: ContainerProps) {
  return (
    <div className={`${maxWidthClasses[maxWidth]} mx-auto ${paddingClasses[maxWidth]} ${className}`}>
      {children}
    </div>
  );
}
