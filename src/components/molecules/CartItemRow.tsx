"use client";

import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { QuantityStepper } from "./QuantityStepper";

/**
 * CartItemRow — Molecule
 *
 * Glass-panel cart line item with image, details, quantity stepper, and price.
 * Matches Shopping_Cart.html Stitch design.
 */

export interface CartItemRowProps {
  image?: string;
  name: string;
  categoryLabel?: string;
  meta?: string;
  quantity: number;
  maxQuantity?: number;
  price: number;
  onQuantityChange: (qty: number) => void;
  onRemove: () => void;
  className?: string;
}

export function CartItemRow({
  image,
  name,
  categoryLabel,
  meta,
  quantity,
  maxQuantity = 99,
  price,
  onQuantityChange,
  onRemove,
  className,
}: CartItemRowProps) {
  return (
    <div
      className={cn(
        "glass-panel rounded-xl overflow-hidden flex flex-col md:flex-row items-center p-6 border border-white/20 transition-all hover:-translate-y-1 hover:shadow-xl group",
        className
      )}
    >
      {/* Image */}
      <div className="w-full md:w-32 h-32 bg-[var(--surface-container)] rounded-lg overflow-hidden flex-shrink-0">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-3xl opacity-20">🏥</span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="md:ms-8 mt-6 md:mt-0 flex-grow w-full">
        <div className="flex justify-between items-start">
          <div>
            {categoryLabel && (
              <span className="text-[10px] uppercase tracking-widest text-[var(--secondary)] font-bold mb-1 block">
                {categoryLabel}
              </span>
            )}
            <h3 className="font-headline font-bold text-xl text-[var(--on-surface)] mb-1">
              {name}
            </h3>
            {meta && (
              <p className="text-sm text-[var(--outline)] font-medium">{meta}</p>
            )}
          </div>
          <button
            onClick={onRemove}
            className="text-[var(--outline)] hover:text-[var(--error)] transition-colors"
            aria-label="Remove item"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 flex justify-between items-center">
          <QuantityStepper
            value={quantity}
            max={maxQuantity}
            onChange={onQuantityChange}
          />
          <span className="font-headline font-bold text-lg text-[var(--primary)]">
            {price.toLocaleString("ar-EG")} ج.م
          </span>
        </div>
      </div>
    </div>
  );
}
