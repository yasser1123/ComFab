"use client";

import { useState } from "react";
import Image from "next/image";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * ProductImageGallery — Client Component
 *
 * Matches Stitch Product_Detail.html layout:
 * - Main image: aspect-[4/5] (tall portrait) with rounded corners
 * - Thumbnail row: 3 equal squares, clicking switches the main image
 * - Active thumbnail has a 2px primary border
 */

interface ProductImageGalleryProps {
  images: string[];
  alt: string;
  badges?: string[];
}

export function ProductImageGallery({ images, alt, badges }: ProductImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const hasImages = images && images.length > 0;

  if (!hasImages) {
    return (
      <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-[var(--surface-container-low)] flex items-center justify-center">
        <Package className="h-24 w-24 text-[var(--outline-variant)] opacity-30" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Main image — 4/5 portrait like stitch design */}
      <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-[var(--surface-container-low)]">
        <Image
          src={images[selectedIndex]}
          alt={alt}
          fill
          priority
          className="object-cover transition-opacity duration-300"
          sizes="(max-width: 768px) 100vw, 50vw"
        />

        {/* Medical spec badges top-start */}
        {badges && badges.length > 0 && (
          <div className="absolute top-5 start-5 flex flex-col gap-2">
            {badges.map((badge, i) => (
              <span
                key={i}
                className="backdrop-blur-md bg-white/70 text-[var(--on-surface)] px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase border border-white/30"
              >
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails row — 3 equal squares */}
      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          {images.slice(0, 3).map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedIndex(i)}
              className={cn(
                "aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-200",
                selectedIndex === i
                  ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/20"
                  : "border-transparent hover:border-[var(--outline-variant)]"
              )}
              aria-label={`صورة ${i + 1}`}
            >
              <Image
                src={img}
                alt={`${alt} - ${i + 1}`}
                width={160}
                height={160}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
