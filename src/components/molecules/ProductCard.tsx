import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/atoms/Badge";
import { AddToWishlist } from "@/components/storefront/AddToWishlist";

/**
 * ProductCard — Molecule
 *
 * Glass-card product tile matching the Stitch Product_Catalog.html pattern.
 * Features hover lift, image zoom, quick-view overlay, and badge support.
 */

export interface ProductCardProps {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
  basePrice: string;
  images: string[];
  shortDescriptionAr?: string | null;
  isActive: boolean;
  badge?: "bestseller" | "new" | null;
  rating?: number;
  categoryLabel?: string;
  className?: string;
}

export function ProductCard({
  id,
  name,
  nameAr,
  slug,
  basePrice,
  images,
  shortDescriptionAr,
  badge,
  rating,
  categoryLabel,
  className,
}: ProductCardProps) {
  const hasImage = images && images.length > 0;

  return (
    <div
      className={cn(
        "glass-card rounded-xl overflow-hidden group border border-white/20 transition-all duration-300 hover:-translate-y-2",
        className
      )}
    >
      {/* Image */}
      <div className="h-72 sm:h-80 relative overflow-hidden bg-[var(--surface-container)]">
        {hasImage ? (
          <Image
            src={images[0]}
            alt={nameAr || name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl opacity-20">🏥</div>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Link
            href={`/products/${slug}`}
            className="bg-white/90 backdrop-blur text-[var(--primary)] font-headline font-bold px-6 py-3 rounded-full scale-90 group-hover:scale-100 transition-transform"
          >
            عرض سريع
          </Link>
        </div>

        {/* Badge */}
        {badge && (
          <div className="absolute top-4 start-4">
            <Badge variant={badge}>{badge === "bestseller" ? "الأكثر مبيعاً" : "جديد"}</Badge>
          </div>
        )}

        {/* Wishlist */}
        <div className="absolute top-3 end-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <AddToWishlist productId={id} variant="icon" />
        </div>
      </div>

      {/* Info */}
      <div className="p-6">
        {categoryLabel && (
          <p className="text-[10px] font-bold text-[var(--secondary)] uppercase tracking-widest mb-1">
            {categoryLabel}
          </p>
        )}
        <Link href={`/products/${slug}`}>
          <h4 className="font-headline font-bold text-[var(--on-surface)] mb-2 line-clamp-1 hover:text-[var(--primary)] transition-colors">
            {nameAr || name}
          </h4>
        </Link>
        {shortDescriptionAr && (
          <p className="text-xs text-[var(--on-surface-variant)] line-clamp-2 mb-3">{shortDescriptionAr}</p>
        )}
        <div className="flex justify-between items-center mb-4">
          <span className="text-xl font-headline font-extrabold text-[var(--primary)]">
            {Number(basePrice).toLocaleString("ar-EG")} <span className="text-xs text-[var(--outline)]">ج.م</span>
          </span>
          {rating && (
            <div className="flex items-center gap-1 text-[var(--tertiary)]">
              <span className="text-sm">★</span>
              <span className="text-xs font-bold">{rating}</span>
            </div>
          )}
        </div>

        {/* Add to Cart CTA — links to detail page for size selection */}
        <Link
          href={`/products/${slug}`}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-[var(--primary)] text-white text-sm font-bold hover:opacity-90 transition-opacity shadow-[0_8px_20px_-4px_var(--primary-shadow,rgba(148,105,236,0.3))]"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
          أضف للسلة
        </Link>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="glass-card rounded-xl overflow-hidden border border-white/20">
      <div className="h-72 sm:h-80 shimmer" />
      <div className="p-6 space-y-3">
        <div className="h-3 shimmer rounded-lg w-1/3" />
        <div className="h-4 shimmer rounded-lg" />
        <div className="flex justify-between items-center mt-4">
          <div className="h-5 shimmer rounded-lg w-20" />
          <div className="h-4 shimmer rounded-lg w-10" />
        </div>
      </div>
    </div>
  );
}
