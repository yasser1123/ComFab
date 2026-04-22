import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

/**
 * EmptyState — Atom
 *
 * Reusable empty state for listing pages with zero items.
 * Provides a consistent, branded empty state with optional action button.
 *
 * Migrated from storefront/EmptyState.tsx → atoms/EmptyState.tsx
 */
export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  emoji?: string;
  className?: string;
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon: LucideIconComp, title, description, actionLabel, actionHref, emoji, className }, ref) => {
    return (
      <div ref={ref} className={cn("py-20 text-center", className)}>
        <div className="max-w-sm mx-auto">
          {/* Icon */}
          <div className="w-24 h-24 rounded-full bg-[var(--primary)]/8 flex items-center justify-center mx-auto mb-6">
            {emoji ? (
              <span className="text-4xl">{emoji}</span>
            ) : (
              <LucideIconComp className="h-10 w-10 text-[var(--primary)]/40" />
            )}
          </div>

          <h3 className="font-headline text-xl font-bold text-[var(--on-surface)] mb-2">
            {title}
          </h3>
          <p className="text-[var(--on-surface-variant)] text-sm leading-relaxed mb-6">
            {description}
          </p>

          {actionLabel && actionHref && (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-2 gradient-primary text-white px-6 py-3 rounded-full font-bold text-sm shadow-primary-cta hover:scale-[0.97] transition-transform"
            >
              {actionLabel}
            </Link>
          )}
        </div>
      </div>
    );
  }
);
EmptyState.displayName = "EmptyState";

export { EmptyState };
