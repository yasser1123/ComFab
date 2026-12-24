"use client";

import { useCallback, useEffect, useState } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

/**
 * Loads the server's cart into the store, and says how that went.
 *
 * The order is built from the server's cart, not from this browser's copy. After
 * signing in on another device the two can differ, so show the one that will be
 * charged. And only the server can say that the cart is empty: until `cart` is
 * "loaded", this browser just knows of nothing.
 */
export function useServerCart() {
  const syncFromServer = useCartStore((state) => state.syncFromServer);
  const [cart, setCart] = useState<"loading" | "loaded" | "failed">("loading");

  const loadCart = useCallback(
    () =>
      syncFromServer().then((answered) => setCart(answered ? "loaded" : "failed")),
    [syncFromServer]
  );

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const retry = () => {
    setCart("loading");
    void loadCart();
  };

  return { cart, loadCart, retry };
}
