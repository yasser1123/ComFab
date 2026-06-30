"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import Link from "next/link";

/**
 * ProductReviews — Client Component
 *
 * Displays reviews and a functional write-review form for authenticated users.
 */

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: {
    name: string | null;
    image: string | null;
  };
}

interface ProductReviewsProps {
  productSlug: string;
  initialReviews: Review[];
}

function StarRating({
  value,
  onChange,
}: {
  value: number;
  onChange?: (v: number) => void;
}) {
  const [hovered, setHovered] = React.useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star)}
          onMouseEnter={() => onChange && setHovered(star)}
          onMouseLeave={() => onChange && setHovered(0)}
          className={onChange ? "cursor-pointer" : "cursor-default"}
          aria-label={`${star} نجوم`}
        >
          <Star
            className={cn(
              "h-5 w-5 transition-colors",
              star <= (hovered || value)
                ? "fill-[var(--tertiary)] text-[var(--tertiary)]"
                : "fill-transparent text-[var(--outline-variant)]"
            )}
          />
        </button>
      ))}
    </div>
  );
}

function getInitials(name: string | null) {
  if (!name) return "؟";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function timeAgo(date: string) {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = (now - then) / 1000;
  if (diff < 3600) return "منذ أقل من ساعة";
  if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
  if (diff < 2592000) return `منذ ${Math.floor(diff / 86400)} يوم`;
  if (diff < 31536000) return `منذ ${Math.floor(diff / 2592000)} شهر`;
  return `منذ ${Math.floor(diff / 31536000)} سنة`;
}

export function ProductReviews({ productSlug, initialReviews }: ProductReviewsProps) {
  const { data: session } = useSession();
  const [reviews, setReviews] = React.useState<Review[]>(initialReviews);
  const [rating, setRating] = React.useState(0);
  const [comment, setComment] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [error, setError] = React.useState("");
  const [showForm, setShowForm] = React.useState(false);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError("يرجى اختيار تقييم");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/products/${productSlug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل إرسال التقييم");
      setSubmitted(true);
      setShowForm(false);
      // Optimistically add the review (pending approval message)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-heading text-2xl font-bold tracking-tight text-[var(--on-surface)]">
            آراء العملاء
          </h3>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 mt-1">
              <StarRating value={Math.round(avgRating)} />
              <span className="text-sm font-bold text-[var(--on-surface)]">
                {avgRating.toFixed(1)}
              </span>
              <span className="text-xs text-[var(--outline)]">
                ({reviews.length} تقييم)
              </span>
            </div>
          )}
        </div>
        {session?.user && !submitted && (
          <button
            onClick={() => setShowForm((v) => !v)}
            className="text-sm font-bold text-[var(--primary)] hover:underline underline-offset-4"
          >
            {showForm ? "إلغاء" : "اكتب تقييم"}
          </button>
        )}
        {!session?.user && (
          <Link
            href="/auth/login"
            className="text-sm font-bold text-[var(--primary)] hover:underline underline-offset-4"
          >
            سجل للكتابة تقييم
          </Link>
        )}
      </div>

      {/* Write review form */}
      {showForm && session?.user && (
        <form
          onSubmit={handleSubmit}
          className="backdrop-blur-md bg-white/60 border border-white/20 rounded-2xl p-6 mb-6 shadow-sm space-y-4"
        >
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-[var(--outline)] mb-2 block">
              تقييمك
            </label>
            <StarRating value={rating} onChange={setRating} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-[var(--outline)] mb-2 block">
              تعليقك (اختياري)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="شاركنا تجربتك مع المنتج..."
              className="w-full rounded-xl border border-[var(--outline-variant)]/30 bg-white/80 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 resize-none"
            />
          </div>
          {error && <p className="text-xs text-[var(--error)]">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[var(--primary)] text-white font-bold text-sm hover:bg-[var(--primary-container)] transition-colors disabled:opacity-60"
          >
            {submitting ? "جاري الإرسال..." : "إرسال التقييم"}
          </button>
        </form>
      )}

      {submitted && (
        <div className="rounded-2xl bg-[var(--secondary)]/10 border border-[var(--secondary)]/20 p-4 mb-6 text-sm text-[var(--secondary)] font-medium">
          شكراً لتقييمك! سيظهر بعد مراجعة الفريق.
        </div>
      )}

      {/* Reviews list */}
      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="backdrop-blur-md bg-white/60 border border-white/20 rounded-2xl p-6 shadow-sm"
            >
              <div className="flex items-start gap-4 mb-3">
                <div className="w-11 h-11 rounded-full bg-[var(--primary-fixed)] flex items-center justify-center font-bold text-[var(--on-primary-fixed)] text-sm flex-shrink-0">
                  {getInitials(review.user.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-sm text-[var(--on-surface)] truncate">
                      {review.user.name || "مجهول"}
                    </p>
                    <span className="text-[10px] text-[var(--outline)] font-bold uppercase tracking-widest flex-shrink-0">
                      {timeAgo(review.createdAt)}
                    </span>
                  </div>
                  <StarRating value={review.rating} />
                </div>
              </div>
              {review.comment && (
                <p className="text-sm text-[var(--on-surface-variant)] leading-relaxed">
                  {review.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="py-10 text-center">
          <p className="text-[var(--on-surface-variant)] text-sm">
            لا توجد تقييمات بعد. كن أول من يقيّم هذا المنتج!
          </p>
        </div>
      )}
    </div>
  );
}
