"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Heart, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

// ── Shared wishlist cache (module-level, shared by ALL instances) ──────────
// This prevents N components from making N identical GET requests.

let cachedWishlistIds: Set<string> | null = null;
let fetchPromise: Promise<Set<string>> | null = null;

async function getWishlistIds(): Promise<Set<string>> {
  // If we already have cached data, return it
  if (cachedWishlistIds) return cachedWishlistIds;

  // If a fetch is already in-flight, reuse it (deduplication)
  if (fetchPromise) return fetchPromise;

  // Start a single fetch that all components will share
  fetchPromise = fetch("/api/wishlist")
    .then((res) => (res.ok ? res.json() : { items: [] }))
    .then((data) => {
      const ids = new Set<string>(
        (data.items ?? []).map((item: { productId: string }) => item.productId)
      );
      cachedWishlistIds = ids;
      fetchPromise = null;
      return ids;
    })
    .catch(() => {
      fetchPromise = null;
      return new Set<string>();
    });

  return fetchPromise;
}

/** Call this after a toggle to update the shared cache */
function updateCache(productId: string, inWishlist: boolean) {
  if (!cachedWishlistIds) cachedWishlistIds = new Set();
  if (inWishlist) {
    cachedWishlistIds.add(productId);
  } else {
    cachedWishlistIds.delete(productId);
  }
}

/** Invalidate cache (e.g. on logout) */
export function clearWishlistCache() {
  cachedWishlistIds = null;
  fetchPromise = null;
}

// ── Component ─────────────────────────────────────────────────────────────

interface AddToWishlistProps {
  productId: string;
  /**
   * Visual variant:
   * - "icon" → small circular button (for ProductCard overlay)
   * - "button" → larger rectangular button (for product detail page)
   */
  variant?: "icon" | "button";
  className?: string;
}

export function AddToWishlist({
  productId,
  variant = "icon",
  className,
}: AddToWishlistProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const hasChecked = useRef(false);

  // Check wishlist status — uses shared cache, runs once per component
  useEffect(() => {
    if (status !== "authenticated" || hasChecked.current) return;

    hasChecked.current = true;
    getWishlistIds().then((ids) => {
      setIsInWishlist(ids.has(productId));
    });
  }, [status, productId]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session?.user) {
      router.push("/auth/login");
      return;
    }

    if (isLoading) return; // Prevent double-clicks

    setIsLoading(true);

    // Optimistic update
    const wasInWishlist = isInWishlist;
    setIsInWishlist(!wasInWishlist);
    updateCache(productId, !wasInWishlist);

    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (!res.ok) {
        // Revert on failure
        setIsInWishlist(wasInWishlist);
        updateCache(productId, wasInWishlist);
      }
    } catch {
      // Revert on error
      setIsInWishlist(wasInWishlist);
      updateCache(productId, wasInWishlist);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Icon variant (ProductCard overlay) ──
  if (variant === "icon") {
    return (
      <button
        onClick={handleToggle}
        disabled={isLoading}
        aria-label={isInWishlist ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
        className={cn(
          "w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center transition-all hover:bg-white shadow-sm",
          className
        )}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-[var(--outline)]" />
        ) : (
          <Heart
            className={cn(
              "h-4 w-4 transition-colors",
              isInWishlist
                ? "fill-red-400 text-red-400"
                : "text-[var(--outline)] hover:text-red-400"
            )}
          />
        )}
      </button>
    );
  }

  // ── Button variant (Product detail page) ──
  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      aria-label={isInWishlist ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
      className={cn(
        "shrink-0 w-10 h-10 rounded-xl border flex items-center justify-center transition-all",
        isInWishlist
          ? "border-red-300 bg-red-50 text-red-400"
          : "border-slate-200 hover:border-red-300 hover:text-red-400",
        className
      )}
    >
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <Heart
          className={cn(
            "h-5 w-5 transition-colors",
            isInWishlist && "fill-red-400"
          )}
        />
      )}
    </button>
  );
}