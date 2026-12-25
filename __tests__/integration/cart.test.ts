/** Cart changes that arrive together. */

import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/cart/route";
import { db } from "@/lib/db";
import { carts } from "@/lib/db/schema";
import { cartService } from "@/lib/services/cart.service";
import {
  addProduct,
  addShopper,
  allAtOnce,
  cartContents,
  emptyDatabase,
} from "./helpers";

// Everyone here is a guest, or calls the service directly.
vi.mock("@/lib/auth", () => ({ auth: async () => null }));

beforeEach(emptyDatabase);

const tenTimes = <T>(task: () => Promise<T>) =>
  allAtOnce(Array.from({ length: 10 }, () => task));

describe("adding to a cart", () => {
  it("counts every tap when ten arrive together", async () => {
    const { size } = await addProduct();
    const { cartId } = await addShopper();

    await tenTimes(() => cartService.addItem(cartId, { sizeId: size.id, quantity: 1 }));

    expect(await cartContents(cartId)).toEqual([{ sizeId: size.id, quantity: 10 }]);
  });
});

describe("a cart from before cookies were signed", () => {
  const OLD = "sess_1700000000000_abcd1234";

  async function oldCart() {
    const { size } = await addProduct();
    const cartId = await cartService.getOrCreate(undefined, OLD);
    await cartService.addItem(cartId, { sizeId: size.id, quantity: 2 });
    return { cartId, lines: [{ sizeId: size.id, quantity: 2 }] };
  }

  it("moves to one new id when ten requests try at once", async () => {
    const { cartId, lines } = await oldCart();
    const newIds = Array.from({ length: 10 }, (_, i) => `new-${i}`);

    const { kept, refused } = await allAtOnce(
      newIds.map((id) => () => cartService.moveSession(OLD, id))
    );

    expect(refused).toEqual([]);
    expect(kept.filter(Boolean)).toHaveLength(1);
    const winner = newIds[kept.indexOf(true)];
    expect(await cartService.findBySession(winner)).toBe(cartId);
    expect(await cartService.findBySession(OLD)).toBeNull();
    expect(await cartContents(cartId)).toEqual(lines);
    expect(await db.select().from(carts)).toHaveLength(1);
  });

  it("is still the shopper's after ten requests with the old cookie", async () => {
    await oldCart();
    const open = (cookie: string) =>
      GET(
        new NextRequest("http://localhost/api/cart", {
          headers: { cookie: `cart-session=${cookie}` },
        })
      );
    const itemsWith = async (cookie: string) =>
      (await (await open(cookie)).json()).totalItems;

    const { kept } = await tenTimes(() => open(OLD));

    const cookies = kept.flatMap((r) => r.cookies.get("cart-session")?.value ?? []);
    expect(cookies).toHaveLength(1);
    expect(await itemsWith(cookies[0])).toBe(2);
    expect(await itemsWith(OLD)).toBe(0);
  });
});

describe("signing in with things in a guest cart", () => {
  it("moves them once, although every request on the page tries to", async () => {
    const { sizes } = await addProduct({ sizes: [{ stock: 9 }, { stock: 9 }] });
    const { userId, cartId } = await addShopper([
      { sizeId: sizes[0].id, quantity: 1 },
    ]);
    const guestCartId = await cartService.getOrCreate(undefined, "guest-1");
    await cartService.addItem(guestCartId, { sizeId: sizes[0].id, quantity: 2 });
    await cartService.addItem(guestCartId, { sizeId: sizes[1].id, quantity: 1 });

    const { refused } = await tenTimes(() =>
      cartService.mergeCarts("guest-1", userId)
    );

    expect(refused).toEqual([]);
    const lines = await cartContents(cartId);
    expect(lines).toHaveLength(2);
    expect(lines).toContainEqual({ sizeId: sizes[0].id, quantity: 3 });
    expect(lines).toContainEqual({ sizeId: sizes[1].id, quantity: 1 });
    expect(await db.select().from(carts)).toHaveLength(1);
  });

  it("creates the shopper's cart when they had none", async () => {
    const { size } = await addProduct();
    const { userId } = await addShopper();
    await db.delete(carts);
    const guestCartId = await cartService.getOrCreate(undefined, "guest-2");
    await cartService.addItem(guestCartId, { sizeId: size.id, quantity: 2 });

    await tenTimes(() => cartService.mergeCarts("guest-2", userId));

    const cartId = await cartService.findByUser(userId);
    expect(await cartContents(cartId!)).toEqual([{ sizeId: size.id, quantity: 2 }]);
  });
});
