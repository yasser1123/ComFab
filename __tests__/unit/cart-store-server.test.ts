/**
 * The cart store and the server.
 *
 * The order is built from the server's cart. A change that stays in the browser
 * charges people for things they removed.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCartStore, type CartItemData } from "@/lib/stores/cart.store";

const line = (id: string, quantity: number): CartItemData => ({
  id: `line-${id}`,
  sizeId: id,
  quantity,
  productName: "Arm sleeve",
  productNameAr: "كم ضاغط",
  productSlug: "arm-sleeve",
  productImage: "/catalogue/burn-arm-sleeve.webp",
  sizeLabel: "M",
  unitPrice: 310,
  stock: 9,
});

/** The same line, as the server sends it. */
const sent = (id: string, quantity: number) => ({
  id: `line-${id}`,
  sizeId: id,
  quantity,
  size: {
    id,
    sizeLabel: "M",
    priceModifier: "10.00",
    stockQuantity: 9,
    product: {
      id: "product-1",
      name: "Arm sleeve",
      nameAr: "كم ضاغط",
      slug: "arm-sleeve",
      basePrice: "300.00",
      images: ["/catalogue/burn-arm-sleeve.webp"],
    },
  },
});

const fetch = vi.fn();
const store = () => useCartStore.getState();

/** Do this, and wait until the store is done with the server. */
async function after(change: () => void) {
  change();
  await vi.waitFor(() => expect(store().isSyncing).toBe(false));
}

const calls = () =>
  fetch.mock.calls.map(([url, init]) => [
    init?.method ?? "GET",
    url,
    init?.body && JSON.parse(init.body),
  ]);

beforeEach(() => {
  fetch.mockReset();
  vi.stubGlobal("fetch", fetch);
  useCartStore.setState({ items: [line("a", 1), line("b", 2)] });
});

describe.each([
  [
    "adding",
    () => store().addItem(line("c", 3)),
    ["POST", "/api/cart", { sizeId: "c", quantity: 3 }],
  ],
  [
    "changing a quantity",
    () => store().updateQuantity("a", 4),
    ["PATCH", "/api/cart/items/a", { quantity: 4 }],
  ],
  [
    "choosing none of it",
    () => store().updateQuantity("a", 0),
    ["DELETE", "/api/cart/items/a", undefined],
  ],
  ["removing", () => store().removeItem("a"), ["DELETE", "/api/cart/items/a", undefined]],
  ["clearing", () => store().clearCart(), ["DELETE", "/api/cart", undefined]],
] as const)("%s", (_, change, call) => {
  it("tells the server, once, and takes over what it answers", async () => {
    // Not what the store worked out by itself: the shopper has another device.
    fetch.mockResolvedValue(Response.json({ items: [sent("z", 7)] }));
    await after(change);

    expect(calls()).toEqual([call]);
    expect(store().items).toEqual([line("z", 7)]);
  });

  it.each([
    ["refuses", () => Promise.resolve(Response.json({ error: "x" }, { status: 409 }))],
    ["does not answer", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("asks for the cart again when the server %s", async (_, answer) => {
    fetch.mockImplementationOnce(answer);
    fetch.mockResolvedValueOnce(Response.json({ items: [sent("a", 1), sent("b", 2)] }));
    await after(change);

    expect(calls()).toEqual([call, ["GET", "/api/cart", undefined]]);
    expect(store().items).toEqual([line("a", 1), line("b", 2)]);
  });
});
