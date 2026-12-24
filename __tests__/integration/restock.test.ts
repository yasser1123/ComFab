/** Adding units to a size and taking them away, while orders come in. */

import { beforeEach, describe, expect, it } from "vitest";
import { orderService } from "@/lib/services/order.service";
import { NotEnoughStockError, productService } from "@/lib/services/product.service";
import {
  addProduct,
  addShopper,
  allAtOnce,
  emptyDatabase,
  sales,
  stockOf,
} from "./helpers";

beforeEach(emptyDatabase);

const ten = <T>(make: (i: number) => T) => Array.from({ length: 10 }, (_, i) => make(i));

describe("restocking", () => {
  it("adds up exactly when ten restocks and ten orders arrive together", async () => {
    const { size } = await addProduct({ stock: 20 });
    const shoppers = await Promise.all(
      ten(() => addShopper([{ sizeId: size.id, quantity: 2 }]))
    );

    // One of each in turn, so that they really meet.
    const { refused } = await allAtOnce<unknown>(
      shoppers.flatMap((shopper) => [
        () => orderService.create(shopper),
        () => productService.changeStock(size.id, 3),
      ])
    );

    expect(refused).toEqual([]);
    expect(await sales()).toEqual({ orders: 10, lines: 10, units: 20 });
    // 20 + 10 x 3 - 10 x 2
    expect(await stockOf(size.id)).toBe(30);
  });

  it("lets a sold-out size be ordered again", async () => {
    const { size } = await addProduct({ stock: 0 });

    expect(await productService.changeStock(size.id, 5)).toMatchObject({
      stockQuantity: 5,
    });

    await orderService.create(await addShopper([{ sizeId: size.id, quantity: 5 }]));
    expect(await stockOf(size.id)).toBe(0);
  });

  it("touches no other size", async () => {
    const { sizes } = await addProduct({
      sizes: [
        { label: "S", stock: 1 },
        { label: "L", stock: 1 },
      ],
    });
    await productService.changeStock(sizes[0].id, 4);

    expect(await stockOf(sizes[0].id)).toBe(5);
    expect(await stockOf(sizes[1].id)).toBe(1);
  });

  it("returns null for a size that does not exist", async () => {
    expect(
      await productService.changeStock("00000000-0000-4000-8000-000000000000", 5)
    ).toBeNull();
  });
});

describe("taking units away", () => {
  it("can take the last one, and refuses to go below zero", async () => {
    const { size } = await addProduct({ stock: 3 });

    const refused = productService.changeStock(size.id, -4);
    await expect(refused).rejects.toBeInstanceOf(NotEnoughStockError);
    await expect(refused).rejects.toMatchObject({ available: 3 });
    expect(await stockOf(size.id)).toBe(3);

    await productService.changeStock(size.id, -3);
    expect(await stockOf(size.id)).toBe(0);
  });

  it("does not go below zero when ten arrive together either", async () => {
    const { size } = await addProduct({ stock: 4 });

    const { kept, refused } = await allAtOnce(
      ten(() => () => productService.changeStock(size.id, -1))
    );

    expect(kept).toHaveLength(4);
    expect(refused).toHaveLength(6);
    // Our own refusal, not the database's constraint coming back as a failure.
    for (const error of refused) expect(error).toBeInstanceOf(NotEnoughStockError);
    expect(await stockOf(size.id)).toBe(0);
  });
});
