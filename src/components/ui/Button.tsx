import { ButtonHTMLAttributes, forwardRef, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-ghost";
type ButtonSize = "small" | "medium" | "large";

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-accent text-white hover:bg-accent-600 shadow-sm hover:shadow-md active:scale-[0.98]",
  secondary: "border-2 border-primary text-primary hover:bg-primary hover:text-white active:scale-[0.98]",
  ghost: "text-primary hover:bg-primary/10 active:bg-primary/15",
  danger: "bg-danger text-white hover:bg-red-600 shadow-sm hover:shadow-md active:scale-[0.98]",
  "danger-ghost": "text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 active:bg-red-100 dark:active:bg-red-900/30",
};

const sizeStyles: Record<ButtonSize, string> = {
  small: "h-8 min-h-[32px] px-3 text-[14px] font-semibold min-w-[84px]",
  medium: "h-10 min-h-[40px] px-4 text-[14px] font-semibold min-w-[84px]",
  large: "h-12 min-h-[48px] px-6 text-[14px] font-semibold min-w-[100px]",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "medium",
      loading = false,
      icon,
      iconPosition = "left",
      children,
      className = "",
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;
    
    const buttonClasses = `
      inline-flex items-center justify-center gap-2
      rounded-[8px] font-semibold whitespace-nowrap flex-shrink-0
      transition-all duration-150
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
      ${variantStyles[variant]}
      ${sizeStyles[size]}
      ${className}
    `.trim().replace(/\s+/g, " ");

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={buttonClasses}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {!loading && icon && iconPosition === "left" && (
          <span className="flex-shrink-0">{icon}</span>
        )}
        <span>{children}</span>
        {!loading && icon && iconPosition === "right" && (
          <span className="flex-shrink-0">{icon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;

// Export button class generator for use with Link components
export function getButtonClasses({
  variant = "primary",
  size = "medium",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return `
    inline-flex items-center justify-center gap-2
    rounded-[8px] font-semibold whitespace-nowrap flex-shrink-0
    transition-all duration-150
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
    ${variantStyles[variant]}
    ${sizeStyles[size]}
    ${className}
  `.trim().replace(/\s+/g, " ");
}
