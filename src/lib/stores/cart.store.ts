"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { minorToNumber, toMinor } from "@/lib/money";
import { calculateTotals, type PricedLine } from "@/lib/pricing";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface CartItemData {
  id: string; // cart_items.id or local temp id
  sizeId: string;
  quantity: number;
  // Denormalized product info for display
  productName: string;
  productNameAr: string;
  productSlug: string;
  productImage: string;
  sizeLabel: string;
  unitPrice: number; // basePrice + priceModifier
  stock: number;
}

/** Shape returned by GET /api/cart and the mutation endpoints. */
interface ServerCartItem {
  id: string;
  sizeId: string;
  quantity: number;
  size: {
    id: string;
    sizeLabel: string;
    priceModifier: string;
    stockQuantity: number;
    product: {
      id: string;
      name: string;
      nameAr: string;
      slug: string;
      basePrice: string;
      images: string[];
    };
  };
}

interface CartState {
  items: CartItemData[];
  isLoading: boolean;
  isOpen: boolean; // For slide-over drawer
  isSyncing: boolean;

  // Actions
  addItem: (item: Omit<CartItemData, "id">) => void;
  updateQuantity: (sizeId: string, quantity: number) => void;
  removeItem: (sizeId: string) => void;
  clearCart: () => void;
  clearCartLocal: () => void;
  setItems: (items: CartItemData[]) => void;
  setLoading: (loading: boolean) => void;
  /** False when the server did not answer, so `items` may be out of date. */
  syncFromServer: () => Promise<boolean>;
  toggleDrawer: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;

  // Computed
  totalItems: () => number;
  subtotal: () => number;
  pricedLines: () => PricedLine[];
}

// ─── Server mapping ────────────────────────────────────────────────────────────

function toCartItemData(row: ServerCartItem): CartItemData {
  const product = row.size.product;
  return {
    id: row.id,
    sizeId: row.sizeId,
    quantity: row.quantity,
    productName: product.name,
    productNameAr: product.nameAr,
    productSlug: product.slug,
    productImage: product.images?.[0] ?? "",
    sizeLabel: row.size.sizeLabel,
    unitPrice: minorToNumber(
      toMinor(product.basePrice) + toMinor(row.size.priceModifier)
    ),
    stock: row.size.stockQuantity,
  };
}

// ─── Store ─────────────────────────────────────────────────────────────────────

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => {
      /**
       * Pull server truth into the store.
       *
       * The server cart is what `orderService.create` reads, so it is
       * authoritative. Any time a sync fails we reconcile rather than leave the
       * two copies disagreeing — a silent divergence here is what caused
       * customers to be charged for lines they had removed.
       */
      const reconcile = async () => {
        try {
          const res = await fetch("/api/cart");
          if (!res.ok) return false;
          const data = await res.json();
          const rows: ServerCartItem[] = data.items ?? [];
          set({ items: rows.map(toCartItemData) });
          return true;
        } catch {
          // Offline or transient: keep the optimistic state and try again on
          // the next mutation.
          return false;
        }
      };

      /** Run a server mutation, reconciling if it does not land. */
      const sync = async (input: RequestInfo, init?: RequestInit) => {
        set({ isSyncing: true });
        try {
          const res = await fetch(input, init);
          if (!res.ok) {
            await reconcile();
            return;
          }
          const data = await res.json();
          if (Array.isArray(data?.items)) {
            set({ items: (data.items as ServerCartItem[]).map(toCartItemData) });
          }
        } catch {
          await reconcile();
        } finally {
          set({ isSyncing: false });
        }
      };

      return {
        items: [],
        isLoading: false,
        isOpen: false,
        isSyncing: false,

        addItem: (item) => {
          const existing = get().items.find((i) => i.sizeId === item.sizeId);
          if (existing) {
            set({
              items: get().items.map((i) =>
                i.sizeId === item.sizeId
                  ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.stock) }
                  : i
              ),
            });
          } else {
            const tempId = `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
            set({ items: [...get().items, { ...item, id: tempId }] });
          }

          void sync("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sizeId: item.sizeId,
              quantity: item.quantity,
            }),
          });
        },

        updateQuantity: (sizeId, quantity) => {
          if (quantity <= 0) {
            get().removeItem(sizeId);
            return;
          }

          const clamped = Math.min(
            quantity,
            get().items.find((i) => i.sizeId === sizeId)?.stock ?? quantity
          );

          set({
            items: get().items.map((i) =>
              i.sizeId === sizeId ? { ...i, quantity: clamped } : i
            ),
          });

          void sync(`/api/cart/items/${sizeId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quantity: clamped }),
          });
        },

        removeItem: (sizeId) => {
          set({ items: get().items.filter((i) => i.sizeId !== sizeId) });

          void sync(`/api/cart/items/${sizeId}`, { method: "DELETE" });
        },

        clearCart: () => {
          set({ items: [] });
          void sync("/api/cart", { method: "DELETE" });
        },

        /**
         * Drop local state without touching the server.
         *
         * Used after checkout, where `orderService.create` has already emptied
         * the server cart; issuing a DELETE there would be a wasted round trip.
         */
        clearCartLocal: () => set({ items: [] }),

        setItems: (items) => set({ items }),

        setLoading: (loading) => set({ isLoading: loading }),

        syncFromServer: reconcile,

        toggleDrawer: () => set({ isOpen: !get().isOpen }),
        openDrawer: () => set({ isOpen: true }),
        closeDrawer: () => set({ isOpen: false }),

        totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
        subtotal: () =>
          minorToNumber(calculateTotals(get().pricedLines()).subtotalMinor),
        pricedLines: () =>
          get().items.map((i) => ({
            unitPriceMinor: toMinor(i.unitPrice),
            quantity: i.quantity,
          })),
      };
    },
    {
      name: "comfab-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
