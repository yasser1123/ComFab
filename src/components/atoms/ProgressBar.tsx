import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * ProgressBar — Atom
 *
 * Simple colored progress bar used in admin dashboard stat cards.
 *
 * Usage:
 *   <ProgressBar value={75} color="primary" />
 *   <ProgressBar value={24} color="secondary" />
 */
export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Progress value 0-100. */
  value: number;
  /** Color variant. */
  color?: "primary" | "secondary" | "muted";
}

const barColorMap: Record<string, string> = {
  primary: "bg-[var(--primary)]",
  secondary: "bg-[var(--secondary)]",
  muted: "bg-[var(--outline)]",
};

const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
  ({ className, value, color = "primary", ...props }, ref) => {
    const clampedValue = Math.min(100, Math.max(0, value));
    return (
      <div
        ref={ref}
        className={cn(
          "h-1.5 bg-[var(--surface-container-low)] rounded-full overflow-hidden",
          className
        )}
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
        {...props}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500", barColorMap[color])}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    );
  }
);
ProgressBar.displayName = "ProgressBar";

export { ProgressBar };
