import * as React from "react";
import { cn } from "@/lib/utils";
import { ProductCard, type ProductCardProps, ProductCardSkeleton } from "@/components/molecules/ProductCard";

/**
 * ProductGrid — Organism
 *
 * Responsive 4-column grid of ProductCards.
 */

export interface ProductGridProps {
  products: ProductCardProps[];
  loading?: boolean;
  skeletonCount?: number;
  className?: string;
}

export function ProductGrid({
  products,
  loading = false,
  skeletonCount = 8,
  className,
}: ProductGridProps) {
  if (loading) {
    return (
      <div className={cn("grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8", className)}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8", className)}>
      {products.map((product) => (
        <ProductCard key={product.id} {...product} />
      ))}
    </div>
  );
}
