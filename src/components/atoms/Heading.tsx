import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Heading — Atom
 *
 * Semantic heading component using Manrope (font-headline).
 * Supports the Editorial "signature" effect: mixing font-light and italic.
 *
 * Usage:
 *   <Heading level={1}>Clinical <Heading.Accent>Precision</Heading.Accent></Heading>
 */

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const sizeMap: Record<HeadingLevel, string> = {
  1: "text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter leading-[0.9]",
  2: "text-3xl md:text-5xl font-bold tracking-tight",
  3: "text-2xl md:text-3xl font-bold",
  4: "text-xl md:text-2xl font-bold",
  5: "text-lg font-bold",
  6: "text-base font-bold",
};

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Heading level 1-6. Defaults to 2. */
  level?: HeadingLevel;
}

const tagMap: Record<HeadingLevel, React.ElementType> = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
};

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ className, level = 2, children, ...props }, ref) => {
    const Tag = tagMap[level];

    return (
      <Tag
        ref={ref}
        className={cn(
          "font-headline text-[var(--on-surface)]",
          sizeMap[level],
          className
        )}
        {...props}
      >
        {children}
      </Tag>
    );
  }
);
Heading.displayName = "Heading";

/**
 * Heading.Accent — Editorial highlight for specific words.
 * Uses italic + font-light for the "signature" effect.
 */
interface AccentProps extends React.HTMLAttributes<HTMLSpanElement> {}

const HeadingAccent = React.forwardRef<HTMLSpanElement, AccentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn("text-[var(--primary)] italic font-light", className)}
        {...props}
      >
        {children}
      </span>
    );
  }
);
HeadingAccent.displayName = "HeadingAccent";

export { Heading, HeadingAccent };
