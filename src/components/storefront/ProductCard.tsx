import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Heart } from "lucide-react";

interface ProductCardProps {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
  basePrice: string;
  images: string[];
  shortDescriptionAr?: string | null;
  isActive: boolean;
}

export function ProductCard({ name, nameAr, slug, basePrice, images, shortDescriptionAr }: ProductCardProps) {
  const hasImage = images && images.length > 0;

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg hover:shadow-[#32b0b0]/10 hover:-translate-y-1 transition-all duration-300">
      {/* Image */}
      <div className="relative aspect-square bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
        {hasImage ? (
          <Image
            src={images[0]}
            alt={nameAr || name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl opacity-20">🏥</div>
          </div>
        )}

        {/* Wishlist */}
        <button className="absolute top-3 end-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white shadow-sm">
          <Heart className="h-4 w-4 text-slate-400 hover:text-red-400 transition-colors" />
        </button>

        {/* Gradient overlay on hover */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Info */}
      <div className="p-5">
        <Link href={`/products/${slug}`}>
          <h3 className="font-semibold text-slate-800 mb-1 line-clamp-1 hover:text-[#1e9090] transition-colors">
            {nameAr || name}
          </h3>
        </Link>
        {shortDescriptionAr && (
          <p className="text-xs text-slate-400 line-clamp-2 mb-3 leading-relaxed">{shortDescriptionAr}</p>
        )}

        <div className="flex items-center justify-between mt-3">
          <div>
            <span className="text-lg font-extrabold gradient-text">
              {Number(basePrice).toLocaleString("ar-EG")}
            </span>
            <span className="text-xs text-slate-400 ms-1">ج.م</span>
          </div>
          <Button size="sm" className="gap-1.5">
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>أضف</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
      <div className="aspect-square shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-4 shimmer rounded-lg" />
        <div className="h-3 shimmer rounded-lg w-3/4" />
        <div className="flex justify-between items-center mt-4">
          <div className="h-5 shimmer rounded-lg w-20" />
          <div className="h-8 shimmer rounded-xl w-16" />
        </div>
      </div>
    </div>
  );
}
