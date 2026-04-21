"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * QuantityStepper — Molecule
 *
 * Surface-container-high pill with ± controls.
 * Matches the Shopping_Cart.html Stitch pattern.
 */

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  className?: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  className,
}: QuantityStepperProps) {
  return (
    <div
      className={cn(
        "flex items-center bg-[var(--surface-container-high)] rounded-full px-3 py-1",
        className
      )}
    >
      <button
        type="button"
        className="p-1 hover:text-[var(--primary)] transition-colors disabled:opacity-30"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="mx-4 font-bold text-sm min-w-[1.5rem] text-center">
        {value}
      </span>
      <button
        type="button"
        className="p-1 hover:text-[var(--primary)] transition-colors disabled:opacity-30"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
