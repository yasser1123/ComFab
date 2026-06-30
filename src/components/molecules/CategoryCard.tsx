import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * CategoryCard — Molecule
 *
 * Image-first category card. No emojis. Full card is clickable (Link).
 * Shows a cover image with gradient overlay and Arabic name.
 * Coming-soon cards are dimmed with a badge overlay.
 */

export interface CategoryCardProps {
  name: string;
  nameAr: string;
  slug: string;
  status: "active" | "under_development" | "inactive";
  imageUrl?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  comingSoonMessageAr?: string | null;
  productCount?: number;
  className?: string;
}

// Curated Unsplash images per category slug (free, no auth)
const categoryImages: Record<string, string> = {
  "burns-garments":
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&q=80&fit=crop",
  "cosmetic-surgery":
    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600&q=80&fit=crop",
  liposuction:
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80&fit=crop",
  "varicose-veins":
    "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=600&q=80&fit=crop",
  "neck-holders":
    "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&q=80&fit=crop",
  "hernia-belts":
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80&fit=crop",
  "belly-belts":
    "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&q=80&fit=crop",
  "cream-products":
    "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80&fit=crop",
  "sports-therapy":
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80&fit=crop",
  "diet-support":
    "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600&q=80&fit=crop",
};

// Fallback gradient per slug (when image fails or no image)
const categoryGradients: Record<string, string> = {
  "burns-garments": "from-orange-500/40 to-red-600/60",
  "cosmetic-surgery": "from-pink-400/40 to-purple-600/60",
  liposuction: "from-violet-400/40 to-indigo-600/60",
  "varicose-veins": "from-blue-400/40 to-teal-600/60",
  "neck-holders": "from-teal-400/40 to-cyan-600/60",
  "hernia-belts": "from-amber-400/40 to-orange-600/60",
};

export function CategoryCard({
  name,
  nameAr,
  slug,
  status,
  imageUrl,
  descriptionAr,
  comingSoonMessageAr,
  productCount,
  className,
}: CategoryCardProps) {
  const isActive = status === "active";
  const displayImage = imageUrl || categoryImages[slug];
  const gradient = categoryGradients[slug] ?? "from-[var(--primary)]/40 to-[var(--secondary)]/60";

  const card = (
    <div
      className={cn(
        "group relative overflow-hidden rounded-3xl aspect-[4/3] bg-[var(--surface-container)]",
        isActive ? "cursor-pointer" : "cursor-default",
        className
      )}
    >
      {/* Cover image */}
      {displayImage ? (
        <Image
          src={displayImage}
          alt={nameAr || name}
          fill
          className={cn(
            "object-cover transition-transform duration-500",
            isActive && "group-hover:scale-105",
            !isActive && "grayscale-[40%]"
          )}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient}`} />
      )}

      {/* Overlay gradient — always present */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

      {/* Coming soon dim */}
      {!isActive && (
        <div className="absolute inset-0 bg-black/30" />
      )}

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end p-5 md:p-6">
        {/* Coming soon badge */}
        {!isActive && (
          <span className="absolute top-4 start-4 text-[10px] font-bold uppercase tracking-widest bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full border border-white/30">
            {comingSoonMessageAr || "قادم قريباً"}
          </span>
        )}

        {/* Product count badge */}
        {isActive && productCount !== undefined && (
          <span className="absolute top-4 start-4 text-[10px] font-semibold bg-black/30 backdrop-blur-sm text-white/90 px-2.5 py-1 rounded-full">
            {productCount} منتج
          </span>
        )}

        <div>
          <h3 className="text-white font-bold text-lg md:text-xl mb-1 leading-snug">
            {nameAr || name}
          </h3>

          {descriptionAr && (
            <p className="text-white/70 text-xs line-clamp-2 mb-3 leading-relaxed">
              {descriptionAr}
            </p>
          )}

          {isActive && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--secondary)] group-hover:gap-3 transition-all duration-200">
              تصفح المنتجات
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-0 ltr:rotate-180" />
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (isActive) {
    return (
      <Link href={`/categories/${slug}`} className="block">
        {card}
      </Link>
    );
  }

  return card;
}
