// @vitest-environment jsdom
/** What the cart page says before the server has answered, and when it does not. */

import { act } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import CartPage from "@/app/(storefront)/cart/page";
import { useCartStore } from "@/lib/stores/cart.store";
import { click, pageText, show } from "./render";

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));

const EMPTY = "سلة التسوق فارغة";

/** A cart line, as the server sends it. */
const LINE = {
  id: "line-1",
  sizeId: "size-1",
  quantity: 1,
  size: {
    id: "size-1",
    sizeLabel: "M",
    priceModifier: "0",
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
};
const fetch = vi.fn();

beforeEach(() => {
  useCartStore.setState({ items: [] });
  fetch.mockReset();
  vi.stubGlobal("fetch", fetch);
});

it("says that the cart is empty only once the server has said so", async () => {
  let answer!: (response: Response) => void;
  fetch.mockReturnValue(new Promise((resolve) => (answer = resolve)));

  await show(<CartPage />);
  expect(pageText()).not.toContain(EMPTY);

  await act(async () => answer(Response.json({ items: [] })));
  expect(pageText()).toContain(EMPTY);
});

it("does not say so in the page the server sends", () => {
  expect(renderToString(<CartPage />)).not.toContain(EMPTY);
});

it.each([
  ["the server fails", async () => Response.json({ error: "x" }, { status: 500 })],
  ["there is no connection", () => Promise.reject(new TypeError("Failed to fetch"))],
])("does not say so when %s, and the shopper can try again", async (_, answer) => {
  fetch.mockImplementationOnce(answer);
  await show(<CartPage />);
  expect(pageText()).not.toContain(EMPTY);
  expect(pageText()).toContain("تعذر تحميل السلة");

  fetch.mockResolvedValue(Response.json({ items: [LINE] }));
  await click("إعادة المحاولة");
  expect(pageText()).toContain("كم ضاغط");
});

it("says so after the shopper has cleared it", async () => {
  fetch.mockResolvedValueOnce(Response.json({ items: [LINE] }));
  await show(<CartPage />);

  fetch.mockResolvedValueOnce(Response.json({ items: [] }));
  await click("مسح الكل");
  expect(pageText()).toContain(EMPTY);
});
