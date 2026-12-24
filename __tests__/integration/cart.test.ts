/** Cart changes that arrive together. */

import { beforeEach, describe, expect, it } from "vitest";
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
