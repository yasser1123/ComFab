/**
 * Many orders at the same moment.
 *
 * The promise under test: the last item in stock is never sold twice. Every test
 * here uses real, separate database connections that really do overlap.
 */

import { beforeEach, describe, expect, it } from "vitest";
import { orderService } from "@/lib/services/order.service";
import { EmptyCartError, OutOfStockError } from "@/lib/services/order-errors";
import {
  addProduct,
  addShopper,
  allAtOnce,
  emptyDatabase,
  sales,
  stockOf,
} from "./helpers";

const SHOPPERS = 20;
/** Races are about timing, so once is not enough. Raise it with ROUNDS=100. */
const ROUNDS = Number(process.env.ROUNDS ?? 12);

beforeEach(emptyDatabase);

const everyone = <T>(make: (i: number) => Promise<T>) =>
  Promise.all(Array.from({ length: SHOPPERS }, (_, i) => make(i)));

describe(`${SHOPPERS} shoppers order at the same moment`, () => {
  it.each(Array.from({ length: ROUNDS }, (_, i) => i + 1))(
    "the last item is sold once (round %i)",
    async () => {
      const { size } = await addProduct({ stock: 1 });
      const shoppers = await everyone(() =>
        addShopper([{ sizeId: size.id, quantity: 1 }])
      );

      const { kept, refused } = await allAtOnce(
        shoppers.map((shopper) => () => orderService.create(shopper))
      );

      expect(kept).toHaveLength(1);
      expect(refused).toHaveLength(SHOPPERS - 1);
      for (const error of refused) {
        expect(error).toBeInstanceOf(OutOfStockError);
        expect((error as OutOfStockError).lines[0].available).toBe(0);
      }
      expect(await stockOf(size.id)).toBe(0);
      expect(await sales()).toEqual({ orders: 1, lines: 1, units: 1 });
    }
  );

  it("sells exactly what there is when carts hold different amounts", async () => {
    const { size } = await addProduct({ stock: 17 });
    // 1, 2, 3, 1, 2, 3, ... adds up to 39, more than twice the stock.
    const shoppers = await everyone((i) =>
      addShopper([{ sizeId: size.id, quantity: (i % 3) + 1 }])
    );

    const { kept } = await allAtOnce(
      shoppers.map((shopper) => () => orderService.create(shopper))
    );

    const left = await stockOf(size.id);
    const sold = await sales();

    expect(sold.units + left).toBe(17);
    expect(sold.orders).toBe(kept.length);
    // Nobody was refused while there was enough: what is left cannot fill even
    // the largest cart, or everyone was served.
    expect(left).toBeLessThan(3);
  });

  it("does not deadlock when carts hold the same two items in opposite order", async () => {
    const { sizes } = await addProduct({
      sizes: [
        { label: "S", stock: SHOPPERS },
        { label: "L", stock: SHOPPERS },
      ],
    });
    const lines = sizes.map((size) => ({ sizeId: size.id, quantity: 1 }));
    const shoppers = await everyone((i) =>
      addShopper(i % 2 === 0 ? lines : [...lines].reverse())
    );

    const { kept, refused } = await allAtOnce(
      shoppers.map((shopper) => () => orderService.create(shopper))
    );

    expect(refused).toEqual([]);
    expect(kept).toHaveLength(SHOPPERS);
    expect(await stockOf(sizes[0].id)).toBe(0);
    expect(await stockOf(sizes[1].id)).toBe(0);
  });
});

describe(`one shopper presses "confirm" ${SHOPPERS} times`, () => {
  it("creates one order, and every press gets that same order", async () => {
    const { size } = await addProduct({ stock: 50 });
    const shopper = await addShopper([{ sizeId: size.id, quantity: 2 }]);
    const press = () =>
      orderService.create({ ...shopper, idempotencyKey: "checkout-1" });

    const { kept, refused } = await allAtOnce(
      Array.from({ length: SHOPPERS }, () => press)
    );

    expect(refused).toEqual([]);
    expect(new Set(kept.map((order) => order.orderNumber)).size).toBe(1);
    expect(kept.filter((order) => !order.replayed)).toHaveLength(1);
    expect(await stockOf(size.id)).toBe(48);
    expect(await sales()).toEqual({ orders: 1, lines: 1, units: 2 });
  });

  it("creates one order even when the presses carry no key", async () => {
    const { size } = await addProduct({ stock: 50 });
    const shopper = await addShopper([{ sizeId: size.id, quantity: 2 }]);

    const { kept, refused } = await allAtOnce(
      Array.from({ length: SHOPPERS }, () => () => orderService.create(shopper))
    );

    expect(kept).toHaveLength(1);
    expect(refused.every((error) => error instanceof EmptyCartError)).toBe(true);
    expect(await stockOf(size.id)).toBe(48);
  });
});
