import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Icon — Atom
 *
 * Wrapper for Material Symbols Outlined icons (used extensively in Stitch designs).
 * Provides consistent sizing and fill control.
 *
 * Usage:
 *   <Icon name="search" />
 *   <Icon name="medical_services" filled size="lg" />
 */

type IconSize = "xs" | "sm" | "md" | "lg" | "xl" | "display";

const sizeMap: Record<IconSize, string> = {
  xs: "text-sm",
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-3xl",
  xl: "text-4xl",
  display: "text-[10rem] md:text-[20rem]",
};

export interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Material Symbols Outlined icon name (e.g. "search", "medical_services"). */
  name: string;
  /** If true, renders the icon with a filled style. */
  filled?: boolean;
  /** Icon size preset. */
  size?: IconSize;
}

const Icon = React.forwardRef<HTMLSpanElement, IconProps>(
  ({ className, name, filled = false, size = "md", style, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn("material-symbols-outlined", sizeMap[size], className)}
        style={{
          fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
          ...style,
        }}
        aria-hidden="true"
        {...props}
      >
        {name}
      </span>
    );
  }
);
Icon.displayName = "Icon";

export { Icon };
