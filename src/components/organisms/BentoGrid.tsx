import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * BentoGrid — Organism
 *
 * Asymmetric 12-column grid layout for BentoCards.
 * Matches Homepage.html Stitch bento section.
 */

export interface BentoGridProps extends React.HTMLAttributes<HTMLDivElement> {}

export function BentoGrid({ className, children, ...props }: BentoGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 auto-rows-[minmax(200px,auto)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
