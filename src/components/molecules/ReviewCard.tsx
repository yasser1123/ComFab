import { cn } from "@/lib/utils";

/**
 * ReviewCard — Molecule
 *
 * Testimonial/review quote card with author and optional rating.
 */

export interface ReviewCardProps {
  quote: string;
  author: string;
  rating?: number;
  emoji?: string;
  className?: string;
}

export function ReviewCard({
  quote,
  author,
  rating,
  emoji,
  className,
}: ReviewCardProps) {
  return (
    <div
      className={cn(
        "relative bg-[var(--surface-container-lowest)] rounded-3xl shadow-sm p-8 hover:shadow-purple transition-all duration-300 hover:-translate-y-1",
        className
      )}
    >
      {emoji && <div className="text-4xl mb-5">{emoji}</div>}
      <p className="text-[var(--on-surface-variant)] italic mb-5 leading-relaxed text-sm">
        &ldquo;{quote}&rdquo;
      </p>
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-[var(--primary)]">{author}</p>
        {rating && (
          <div className="flex items-center gap-1 text-[var(--tertiary)]">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={cn("text-sm", i < rating ? "opacity-100" : "opacity-20")}>★</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
