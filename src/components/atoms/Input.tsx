import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Input — Atom
 *
 * Clinical Ethereal borderless input inside a surface-container-high
 * pill-shaped wrapper. Supports leading icon slot.
 *
 * Usage:
 *   <Input placeholder="Search..." icon={<Search />} />
 *   <Input type="email" pill />
 */
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Optional icon element rendered at the start of the input. */
  icon?: React.ReactNode;
  /** If true, wraps the input in a pill-shaped container. */
  pill?: boolean;
  /** Additional className for the outer wrapper. */
  wrapperClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, pill = false, wrapperClassName, type, ...props }, ref) => {
    if (pill || icon) {
      return (
        <div
          className={cn(
            "flex items-center bg-[var(--surface-container-high)] rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-[var(--primary)]/20 transition-all",
            wrapperClassName
          )}
        >
          {icon && (
            <span className="flex-shrink-0 text-[var(--outline)] me-2">
              {icon}
            </span>
          )}
          <input
            type={type}
            ref={ref}
            className={cn(
              "bg-transparent border-none focus:ring-0 text-sm w-full font-[var(--font-sans)] outline-none placeholder:text-[var(--outline-variant)]",
              className
            )}
            {...props}
          />
        </div>
      );
    }

    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "w-full h-14 px-4 bg-[var(--surface-container-lowest)] border-0 rounded-xl focus:ring-2 focus:ring-[var(--primary)]/40 text-[var(--on-surface)] placeholder:text-[var(--outline-variant)] transition-all shadow-sm text-sm",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
