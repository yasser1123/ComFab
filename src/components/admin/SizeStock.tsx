"use client";

import { useState } from "react";
import { Minus, Package, Plus } from "lucide-react";
import { Button } from "@/components/atoms/Button";

type Size = { id: string; sizeLabel: string; sku: string; stockQuantity: number };

/**
 * The stock of each size, with a way to add units and take them away.
 *
 * Beside the product form and not in it: a change here is saved at once, and is
 * sent as a change. The number on this page can be minutes old.
 */
export function SizeStock({ sizes }: { sizes: Size[] }) {
  return (
    <div className="max-w-4xl bg-[var(--surface-container-lowest)] rounded-2xl border border-[var(--outline-variant)]/10 shadow-sm p-6 space-y-4">
      <div className="flex items-center gap-2 border-b border-[var(--outline-variant)]/10 pb-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
          <Package className="h-4 w-4 text-white" />
        </div>
        <div>
          <h2 className="text-base font-bold text-[var(--on-surface)]">Stock</h2>
          <p className="text-[10px] text-[var(--outline)]">
            Saved right away, separately from the form below
          </p>
        </div>
      </div>
      {sizes.length === 0 ? (
        <p className="text-sm text-[var(--outline)] text-center py-4">
          This product has no sizes, so it cannot be ordered.
        </p>
      ) : (
        <div className="space-y-3">
          {sizes.map((size) => (
            <SizeRow key={size.id} size={size} />
          ))}
        </div>
      )}
    </div>
  );
}

function SizeRow({ size }: { size: Size }) {
  const [stock, setStock] = useState(size.stockQuantity);
  const [amount, setAmount] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const units = Number(amount);
  const canSave = !isSaving && Number.isInteger(units) && units > 0;

  async function save(change: number) {
    setIsSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/product-sizes/${size.id}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ change }),
      });
      const data = await res.json();

      if (res.ok) {
        setStock(data.stockQuantity);
        setAmount("");
      } else {
        if (typeof data.available === "number") setStock(data.available);
        setError(data.error);
      }
    } catch {
      // Trying again could add the same delivery twice, so do not suggest it.
      setError(
        "No answer from the server. The change may have been saved: reload the page and check before trying again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      role="group"
      aria-label={`Size ${size.sizeLabel}`}
      className="p-4 rounded-xl bg-[var(--surface-container-low)]/50 border border-[var(--outline-variant)]/10"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-32">
          <p className="text-sm font-semibold text-[var(--on-surface)]">
            {size.sizeLabel}
          </p>
          <p className="text-[10px] text-[var(--outline)]">{size.sku}</p>
        </div>
        <p
          className={`text-sm font-semibold ${
            stock === 0 ? "text-red-600" : "text-[var(--on-surface)]"
          }`}
        >
          {stock} in stock
        </p>
        <input
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          aria-label="Units"
          placeholder="Units"
          className="w-24 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--secondary)] focus:ring-1 focus:ring-[var(--secondary)]/30 bg-white text-[var(--on-surface)] placeholder:text-slate-400 transition-colors"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canSave}
          onClick={() => save(units)}
        >
          <Plus className="h-3 w-3" />
          Add
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canSave}
          onClick={() => save(-units)}
        >
          <Minus className="h-3 w-3" />
          Take away
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
