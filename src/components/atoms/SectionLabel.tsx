import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * SectionLabel — Atom
 *
 * Uppercase, tracked-out label used above section headings.
 * Clinical Ethereal pattern: `font-label text-xs font-bold uppercase tracking-widest`
 *
 * Usage:
 *   <SectionLabel>Premium Collections</SectionLabel>
 *   <SectionLabel color="secondary">Certified Excellence</SectionLabel>
 */

export interface SectionLabelProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  /** Color variant. Defaults to "primary". */
  color?: "primary" | "secondary" | "muted";
}

const colorMap: Record<string, string> = {
  primary: "text-[var(--primary)]",
  secondary: "text-[var(--secondary)]",
  muted: "text-[var(--outline)]",
};

const SectionLabel = React.forwardRef<HTMLSpanElement, SectionLabelProps>(
  ({ className, color = "primary", children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "block text-xs font-bold uppercase tracking-widest",
          colorMap[color],
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);
SectionLabel.displayName = "SectionLabel";

export { SectionLabel };
