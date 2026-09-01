"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/atoms/Button";
import {
  Loader2,
  Star,
  Check,
  X,
  MessageSquare,
  AlertTriangle,
} from "lucide-react";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  isApproved: boolean;
  createdAt: string;
  customerName: string;
  productName: string;
  productNameAr: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/reviews");
      const data = await res.json();
      setReviews(data.reviews || []);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleModerate = async (reviewId: string, approve: boolean) => {
    setUpdatingId(reviewId);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, isApproved: approve }),
      });
      if (res.ok) {
        setReviews((prev) =>
          prev.map((r) =>
            r.id === reviewId ? { ...r, isApproved: approve } : r
          )
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered =
    filter === "all"
      ? reviews
      : filter === "pending"
      ? reviews.filter((r) => !r.isApproved)
      : reviews.filter((r) => r.isApproved);

  const pendingCount = reviews.filter((r) => !r.isApproved).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Review Moderation</h1>
        <p className="text-sm text-slate-500 mt-1">
          {reviews.length} reviews total · {pendingCount} pending
        </p>
      </div>

      {/* Warning banner for pending */}
      {pendingCount > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
          <p className="text-sm text-amber-700">
            <strong>{pendingCount}</strong> review{pendingCount > 1 ? "s" : ""}{" "}
            awaiting moderation
          </p>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {(["all", "pending", "approved"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === f
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {f === "all"
              ? `All (${reviews.length})`
              : f === "pending"
              ? `Pending (${pendingCount})`
              : `Approved (${reviews.length - pendingCount})`}
          </button>
        ))}
      </div>

      {/* Reviews List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <MessageSquare className="h-12 w-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500">No reviews found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((review) => (
            <div
              key={review.id}
              className={`bg-white rounded-xl border p-5 transition-all ${
                review.isApproved
                  ? "border-slate-100"
                  : "border-amber-200 shadow-sm"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* Product & Customer */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-semibold text-slate-700">
                      {review.productNameAr || review.productName}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs text-slate-500">
                      by {review.customerName}
                    </span>
                  </div>

                  {/* Stars */}
                  <div className="flex items-center gap-0.5 mb-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          s <= review.rating
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                    <span className="text-xs text-slate-400 ml-2">
                      {review.rating}/5
                    </span>
                  </div>

                  {/* Comment */}
                  {review.comment && (
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  )}

                  {/* Date & Status */}
                  <div className="flex items-center gap-3 mt-3">
                    <span className="text-[10px] text-slate-400">
                      {new Date(review.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        review.isApproved
                          ? "bg-green-50 text-green-600"
                          : "bg-amber-50 text-amber-600"
                      }`}
                    >
                      {review.isApproved ? "Approved" : "Pending"}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {!review.isApproved && (
                    <Button
                      size="sm"
                      className="gap-1 h-8 text-xs bg-green-500 hover:bg-green-600"
                      disabled={updatingId === review.id}
                      onClick={() => handleModerate(review.id, true)}
                    >
                      {updatingId === review.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Check className="h-3 w-3" />
                      )}
                      Approve
                    </Button>
                  )}
                  {review.isApproved && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 h-8 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                      disabled={updatingId === review.id}
                      onClick={() => handleModerate(review.id, false)}
                    >
                      {updatingId === review.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <X className="h-3 w-3" />
                      )}
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
