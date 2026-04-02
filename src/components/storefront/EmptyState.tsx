import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  emoji?: string;
}

/**
 * Reusable empty state component for listing pages with zero items.
 * Provides a consistent, branded empty state with optional action button.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  emoji,
}: EmptyStateProps) {
  return (
    <div className="py-20 text-center">
      <div className="max-w-sm mx-auto">
        {/* Icon */}
        <div className="w-24 h-24 rounded-full bg-[#6c3fc2]/8 flex items-center justify-center mx-auto mb-6">
          {emoji ? (
            <span className="text-4xl">{emoji}</span>
          ) : (
            <Icon className="h-10 w-10 text-[#6c3fc2]/40" />
          )}
        </div>

        <h3 className="font-headline text-xl font-bold text-[#191c1e] mb-2">
          {title}
        </h3>
        <p className="text-[#4a4453] text-sm leading-relaxed mb-6">
          {description}
        </p>

        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6c3fc2] to-[#865add] text-white px-6 py-3 rounded-full font-bold text-sm shadow-xl shadow-[#6c3fc2]/20 hover:scale-[0.97] transition-transform"
          >
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
