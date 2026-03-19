"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Heart,
  Trash2,
  ShoppingCart,
} from "lucide-react";

interface WishlistItem {
  id: string;
  productId: string;
  createdAt: string;
  product: {
    id: string;
    name: string;
    nameAr: string;
    slug: string;
    basePrice: string;
    images: string[];
    shortDescription: string | null;
    shortDescriptionAr: string | null;
  };
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/wishlist")
      .then((res) => res.json())
      .then((data) => setItems(data.items || []))
      .finally(() => setIsLoading(false));
  }, []);

  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    try {
      await fetch(`/api/wishlist/${productId}`, { method: "DELETE" });
      setItems((prev) => prev.filter((item) => item.productId !== productId));
    } finally {
      setRemovingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">المفضلة</h2>
        <p className="text-sm text-slate-400 mt-1">
          المنتجات التي أعجبتك ({items.length})
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <Heart className="h-8 w-8 text-red-300" />
          </div>
          <h3 className="font-bold text-lg mb-2">قائمة المفضلة فارغة</h3>
          <p className="text-sm text-slate-400 mb-6">
            أضف المنتجات التي تعجبك للعودة إليها لاحقاً
          </p>
          <Button asChild>
            <Link href="/products">تصفح المنتجات</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm group hover:shadow-md hover:border-[#32b0b0]/20 transition-all"
            >
              {/* Image */}
              <Link href={`/products/${item.product.slug}`}>
                <div className="aspect-[4/3] bg-slate-50 relative overflow-hidden">
                  {item.product.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.product.images[0]}
                      alt={item.product.nameAr}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-4xl opacity-10">🏥</span>
                    </div>
                  )}
                </div>
              </Link>

              {/* Content */}
              <div className="p-4">
                <Link href={`/products/${item.product.slug}`}>
                  <h3 className="font-bold text-sm mb-1 hover:text-[#32b0b0] transition-colors">
                    {item.product.nameAr || item.product.name}
                  </h3>
                </Link>
                {(item.product.shortDescriptionAr ||
                  item.product.shortDescription) && (
                  <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                    {item.product.shortDescriptionAr ||
                      item.product.shortDescription}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <span className="font-bold gradient-text">
                    {parseFloat(item.product.basePrice).toLocaleString("ar-EG")}{" "}
                    ج.م
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-xs"
                      asChild
                    >
                      <Link href={`/products/${item.product.slug}`}>
                        <ShoppingCart className="h-3.5 w-3.5" />
                        عرض
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50"
                      onClick={() => handleRemove(item.productId)}
                      disabled={removingId === item.productId}
                    >
                      {removingId === item.productId ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
