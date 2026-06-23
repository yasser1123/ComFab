"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * ProductImageGallery — Client Component
 *
 * Interactive image gallery for the product detail page.
 * Clicking a thumbnail switches the main displayed image.
 * Fixes GitHub Issue #24: Image switching not working.
 */

interface ProductImageGalleryProps {
  images: string[];
  alt: string;
}

export function ProductImageGallery({ images, alt }: ProductImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const hasImages = images && images.length > 0;

  if (!hasImages) {
    return (
      <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-100">
        <div className="w-full h-full flex items-center justify-center text-8xl opacity-20">
          🏥
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Main Image */}
      <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-100 relative">
        <Image
          src={images[selectedIndex]}
          alt={alt}
          width={600}
          height={600}
          className="w-full h-full object-cover transition-opacity duration-300"
          priority
        />
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div className="flex gap-3 mt-4">
          {images.slice(0, 6).map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedIndex(i)}
              className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                selectedIndex === i
                  ? "border-[#32b0b0] ring-2 ring-[#32b0b0]/20 scale-105"
                  : "border-slate-100 hover:border-[#32b0b0]/50"
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <Image
                src={img}
                alt={`${alt} - ${i + 1}`}
                width={80}
                height={80}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
