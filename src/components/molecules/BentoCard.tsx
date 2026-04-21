import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * BentoCard — Molecule
 *
 * Large rounded-[2.5rem] container for hero/feature sections.
 * Supports image overlays, gradient backgrounds, and stat displays.
 */

export interface BentoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Grid span using Tailwind col-span classes. */
  colSpan?: string;
  /** Background variant. */
  variant?: "surface" | "primary" | "secondary" | "image";
  /** If true, adds hover scale effect on child images. */
  imageHover?: boolean;
}

const variantMap: Record<string, string> = {
  surface: "bg-[var(--surface-container-low)] shadow-sm",
  primary: "bg-[var(--primary)] text-white",
  secondary: "bg-[var(--secondary-container)]",
  image: "bg-[var(--surface-container-lowest)]",
};

const BentoCard = React.forwardRef<HTMLDivElement, BentoCardProps>(
  ({ className, colSpan, variant = "surface", imageHover = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "group relative overflow-hidden rounded-[2.5rem]",
          colSpan,
          variantMap[variant],
          imageHover && "[&_img]:transition-transform [&_img]:duration-700 [&_img]:group-hover:scale-110",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
BentoCard.displayName = "BentoCard";

export { BentoCard };
