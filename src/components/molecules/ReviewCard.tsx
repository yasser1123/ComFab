import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * ReviewCard — Molecule
 *
 * Testimonial/review quote card with author and optional star rating.
 * No emojis — uses a decorative quotation mark instead.
 */

export interface ReviewCardProps {
  quote: string;
  author: string;
  rating?: number;
  className?: string;
}

export function ReviewCard({
  quote,
  author,
  rating,
  className,
}: ReviewCardProps) {
  return (
    <div
      className={cn(
        "relative bg-[var(--surface-container-lowest)] rounded-3xl shadow-sm p-8 hover:shadow-md transition-all duration-300 hover:-translate-y-1",
        className
      )}
    >
      {/* Decorative quote mark */}
      <div className="text-5xl font-black text-[var(--primary)]/15 leading-none mb-3 select-none">
        &ldquo;
      </div>
      <p className="text-[var(--on-surface-variant)] leading-relaxed text-sm mb-5">
        {quote}
      </p>
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-[var(--primary)]">{author}</p>
        {rating && (
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-3.5 w-3.5",
                  i < rating
                    ? "fill-[var(--tertiary)] text-[var(--tertiary)]"
                    : "fill-transparent text-[var(--outline-variant)]"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
