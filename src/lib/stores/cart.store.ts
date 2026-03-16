"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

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

interface CartState {
  items: CartItemData[];
  isLoading: boolean;
  isOpen: boolean; // For slide-over drawer

  // Actions
  addItem: (item: Omit<CartItemData, "id">) => void;
  updateQuantity: (sizeId: string, quantity: number) => void;
  removeItem: (sizeId: string) => void;
  clearCart: () => void;
  setItems: (items: CartItemData[]) => void;
  setLoading: (loading: boolean) => void;
  toggleDrawer: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;

  // Computed
  totalItems: () => number;
  subtotal: () => number;
}

// ─── Store ─────────────────────────────────────────────────────────────────────

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      isOpen: false,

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
      },

      updateQuantity: (sizeId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(sizeId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.sizeId === sizeId ? { ...i, quantity: Math.min(quantity, i.stock) } : i
          ),
        });
      },

      removeItem: (sizeId) => {
        set({ items: get().items.filter((i) => i.sizeId !== sizeId) });
      },

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),

      setLoading: (loading) => set({ isLoading: loading }),

      toggleDrawer: () => set({ isOpen: !get().isOpen }),
      openDrawer: () => set({ isOpen: true }),
      closeDrawer: () => set({ isOpen: false }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    }),
    {
      name: "comfab-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
