/** What one order writes, what it costs, and what is refused. */

import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { addresses, doctorMonthlyUsage, productSizes, products } from "@/lib/db/schema";
import { orderService } from "@/lib/services/order.service";
import {
  AddressNotFoundError,
  EmptyCartError,
  IdempotencyKeyTakenError,
  OutOfStockError,
  TotalChangedError,
} from "@/lib/services/order-errors";
import {
  addProduct,
  addShopper,
  approveDoctor,
  cartContents,
  emptyDatabase,
  sales,
  stockOf,
} from "./helpers";

beforeEach(emptyDatabase);

const nothingSold = { orders: 0, lines: 0, units: 0 };

describe("placing an order", () => {
  it("writes the order, takes the stock and empties the cart", async () => {
    const { sizes } = await addProduct({
      price: "300.00",
      sizes: [
        { label: "M", stock: 10 },
        { label: "XL", stock: 4, priceModifier: "49.99" },
      ],
    });
    const shopper = await addShopper([
      { sizeId: sizes[0].id, quantity: 2 },
      { sizeId: sizes[1].id, quantity: 1 },
    ]);

    const order = await orderService.create({
      ...shopper,
      customerName: "منى تجريبي",
      customerPhone: "01000000000",
    });

    // 2 x 300 + 349.99, and 50 for delivery.
    expect(order).toMatchObject({
      status: "pending",
      subtotal: "949.99",
      discountTotal: "0.00",
      shippingCost: "50.00",
      total: "999.99",
      customerName: "منى تجريبي",
      customerPhone: "01000000000",
      shippingAddressId: shopper.shippingAddressId,
      stockReserved: true,
    });
    expect(order.items).toHaveLength(2);
    expect(await stockOf(sizes[0].id)).toBe(8);
    expect(await stockOf(sizes[1].id)).toBe(3);
    expect(await cartContents(shopper.cartId)).toEqual([]);
  });

  it("charges the same 50 EGP delivery on a large order", async () => {
    // The pages have shown 50 on every order since free shipping was removed.
    // The server still dropped it from 1000 EGP up.
    const { size } = await addProduct({ price: "1000.00" });
    const shopper = await addShopper([{ sizeId: size.id, quantity: 2 }]);

    const order = await orderService.create(shopper);

    expect(order.shippingCost).toBe("50.00");
    expect(order.total).toBe("2050.00");
  });

  it("stores a new address with the order", async () => {
    const { size } = await addProduct();
    const { userId, cartId } = await addShopper([{ sizeId: size.id, quantity: 1 }]);

    const order = await orderService.create({
      userId,
      cartId,
      shippingAddress: { line1: "9 New Street", city: "Alexandria" },
    });

    const [address] = await db
      .select()
      .from(addresses)
      .where(eq(addresses.id, order.shippingAddressId!));
    expect(address).toMatchObject({ userId, line1: "9 New Street" });
  });

  it("applies an approved doctor's discount and counts it once", async () => {
    const { size } = await addProduct({ price: "333.33" });
    const shopper = await addShopper([{ sizeId: size.id, quantity: 3 }]);
    const profile = await approveDoctor(shopper.userId, 15);

    const order = await orderService.create(shopper);

    // 999.99, less 15% (149.9985, rounded to 150.00), plus 50.
    expect(order).toMatchObject({
      subtotal: "999.99",
      discountTotal: "150.00",
      total: "899.99",
      discountDoctorProfileId: profile.id,
    });
    expect(await db.select().from(doctorMonthlyUsage)).toMatchObject([
      { doctorProfileId: profile.id, piecesOrdered: 3, discountTotal: "150.00" },
    ]);
  });
});

describe("trying again after an order went through", () => {
  it("returns the same order, although the cart is empty by now", async () => {
    // The answer to the first try got lost on a bad connection. The page sends
    // it again with the same key.
    const { size } = await addProduct({ stock: 5 });
    const { userId, cartId } = await addShopper([{ sizeId: size.id, quantity: 1 }]);
    const submit = () =>
      orderService.create({
        userId,
        cartId,
        shippingAddress: { line1: "9 New Street", city: "Alexandria" },
        idempotencyKey: "same-checkout",
      });

    const first = await submit();
    const second = await submit();

    expect(second.orderNumber).toBe(first.orderNumber);
    expect(second.replayed).toBe(true);
    expect(second.items).toHaveLength(1);
    expect(await stockOf(size.id)).toBe(4);
    // One saved address from the helper, one from the order. Not two.
    expect(await db.select().from(addresses)).toHaveLength(2);
  });

  it("does not hand one customer's order to another who sends the same key", async () => {
    const { size } = await addProduct({ stock: 5 });
    const first = await addShopper([{ sizeId: size.id, quantity: 1 }]);
    const second = await addShopper([{ sizeId: size.id, quantity: 1 }]);
    await orderService.create({ ...first, idempotencyKey: "key" });

    await expect(
      orderService.create({ ...second, idempotencyKey: "key" })
    ).rejects.toBeInstanceOf(IdempotencyKeyTakenError);

    // Refused after the stock was taken inside the transaction. It is back, once.
    expect(await stockOf(size.id)).toBe(4);
    expect(await cartContents(second.cartId)).toHaveLength(1);
  });
});

describe("an order that cannot be filled", () => {
  it("names every line that is short, and takes nothing", async () => {
    const { sizes } = await addProduct({
      sizes: [
        { label: "S", stock: 10 },
        { label: "M", stock: 2 },
        { label: "L", stock: 0 },
      ],
    });
    const shopper = await addShopper(
      sizes.map((size) => ({ sizeId: size.id, quantity: 3 }))
    );

    const error = await orderService.create(shopper).catch((e) => e);

    expect(error).toBeInstanceOf(OutOfStockError);
    expect(
      (error as OutOfStockError).lines
        .map(({ name, requested, available }) => ({ name, requested, available }))
        .sort((a, b) => b.available - a.available)
    ).toEqual([
      { name: "كم ضاغط (M)", requested: 3, available: 2 },
      { name: "كم ضاغط (L)", requested: 3, available: 0 },
    ]);
    expect(await stockOf(sizes[0].id)).toBe(10);
    expect(await sales()).toEqual(nothingSold);
    expect(await cartContents(shopper.cartId)).toHaveLength(3);
  });

  it("refuses a product that was taken off the shop", async () => {
    const { product, size } = await addProduct({ stock: 5 });
    const shopper = await addShopper([{ sizeId: size.id, quantity: 1 }]);
    await db
      .update(products)
      .set({ isActive: false })
      .where(eq(products.id, product.id));

    await expect(orderService.create(shopper)).rejects.toBeInstanceOf(
      OutOfStockError
    );
    expect(await stockOf(size.id)).toBe(5);
  });

  it("refuses a total other than the one the shopper was shown", async () => {
    const { product, size } = await addProduct({ price: "300.00", stock: 5 });
    const shopper = await addShopper([{ sizeId: size.id, quantity: 1 }]);
    await db
      .update(products)
      .set({ basePrice: "320.00" })
      .where(eq(products.id, product.id));

    const error = await orderService
      .create({ ...shopper, expectedTotal: "350.00" })
      .catch((e) => e);

    expect(error).toBeInstanceOf(TotalChangedError);
    expect((error as TotalChangedError).totalMinor).toBe(37_000);
    expect(await sales()).toEqual(nothingSold);

    const order = await orderService.create({
      ...shopper,
      expectedTotal: "370.00",
    });
    expect(order.total).toBe("370.00");
  });

  it("refuses an empty cart, and a shopper with no cart", async () => {
    const shopper = await addShopper();
    await expect(orderService.create(shopper)).rejects.toBeInstanceOf(EmptyCartError);
    await expect(
      orderService.create({ ...shopper, cartId: null })
    ).rejects.toBeInstanceOf(EmptyCartError);
  });

  it("refuses to send an order to someone else's address", async () => {
    const { size } = await addProduct({ stock: 5 });
    const shopper = await addShopper([{ sizeId: size.id, quantity: 1 }]);
    const other = await addShopper();

    await expect(
      orderService.create({
        ...shopper,
        shippingAddressId: other.shippingAddressId,
      })
    ).rejects.toBeInstanceOf(AddressNotFoundError);
    expect(await stockOf(size.id)).toBe(5);
  });
});

describe("the database's own rule", () => {
  it("refuses stock below zero, whatever code asks for it", async () => {
    const { size } = await addProduct({ stock: 1 });

    await expect(
      db
        .update(productSizes)
        .set({ stockQuantity: -1 })
        .where(eq(productSizes.id, size.id))
    ).rejects.toMatchObject({ cause: { code: "23514" } });
    expect(await stockOf(size.id)).toBe(1);
  });
});
