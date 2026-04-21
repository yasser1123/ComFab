import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Badge — Atom
 *
 * Clinical Ethereal badges: tiny, uppercase, tracked-out text inside pill
 * containers with 10% opacity fills.
 *
 * Variants:
 *  - bestseller: Secondary (teal) background/text
 *  - new: Primary (lavender) background/text
 *  - active: Success teal tint
 *  - coming-soon: Primary tint, subdued
 *  - processing: Primary dim tint
 *  - shipped: Secondary-container tint
 *  - delivered: Secondary-container tint, bold
 *  - default: Neutral surface
 */
const badgeVariants = cva(
  "inline-flex items-center font-bold uppercase tracking-widest rounded-full",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--surface-container-high)] text-[var(--on-surface-variant)]",
        bestseller:
          "bg-[var(--secondary)]/90 backdrop-blur text-white",
        new:
          "bg-[var(--primary)]/90 backdrop-blur text-white",
        active:
          "bg-[var(--secondary)]/12 text-[var(--secondary)]",
        "coming-soon":
          "bg-[var(--primary)]/12 text-[var(--primary)]",
        processing:
          "bg-[var(--primary-container)]/20 text-[var(--primary)]",
        shipped:
          "bg-[var(--secondary-container)]/40 text-[var(--on-secondary-container)]",
        delivered:
          "bg-[var(--secondary-container)]/40 text-[var(--on-secondary-container)]",
        destructive:
          "bg-[var(--error-container)] text-[var(--on-error-container)]",
      },
      size: {
        default: "px-3 py-1 text-[10px]",
        sm: "px-2 py-0.5 text-[9px]",
        lg: "px-4 py-1.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
