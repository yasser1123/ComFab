/** Moving an order along, and undoing one. */

import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { doctorMonthlyUsage, orders } from "@/lib/db/schema";
import {
  canChangeStatus,
  ORDER_STATUSES,
  type OrderStatus,
} from "@/lib/order-status";
import { adminService } from "@/lib/services/admin.service";
import { orderService } from "@/lib/services/order.service";
import { StatusChangeError } from "@/lib/services/order-errors";
import {
  addProduct,
  addShopper,
  allAtOnce,
  approveDoctor,
  emptyDatabase,
  stockOf,
} from "./helpers";

beforeEach(emptyDatabase);

async function placeOrder(quantity = 2, stock = 5) {
  const { size } = await addProduct({ stock });
  const shopper = await addShopper([{ sizeId: size.id, quantity }]);
  const order = await orderService.create(shopper);
  return { order, size, shopper };
}

const setStatus = (id: string, status: OrderStatus) =>
  db.update(orders).set({ status }).where(eq(orders.id, id));

describe("cancelling an order", () => {
  it.each(["pending", "confirmed", "processing", "shipped"] as const)(
    "gives the stock back from %s",
    async (from) => {
      const { order, size } = await placeOrder(2, 5);
      await setStatus(order.id, from);
      expect(await stockOf(size.id)).toBe(3);

      const cancelled = await orderService.update(order.id, {
        status: "cancelled",
      });

      expect(cancelled).toMatchObject({ status: "cancelled", stockReserved: false });
      expect(await stockOf(size.id)).toBe(5);
    }
  );

  it("gives it back once when twenty admins cancel together", async () => {
    const { order, size } = await placeOrder(2, 5);

    const { refused } = await allAtOnce(
      Array.from(
        { length: 20 },
        () => () => orderService.update(order.id, { status: "cancelled" })
      )
    );

    expect(refused).toEqual([]);
    expect(await stockOf(size.id)).toBe(5);
  });

  it("lets the returned item be sold again, and only once", async () => {
    const { order, size } = await placeOrder(1, 1);
    expect(await stockOf(size.id)).toBe(0);
    await orderService.update(order.id, { status: "cancelled" });

    const shoppers = await Promise.all(
      Array.from({ length: 20 }, () =>
        addShopper([{ sizeId: size.id, quantity: 1 }])
      )
    );
    const { kept } = await allAtOnce(
      shoppers.map((shopper) => () => orderService.create(shopper))
    );

    expect(kept).toHaveLength(1);
    expect(await stockOf(size.id)).toBe(0);
  });

  it("adds nothing for an order from before stock was tracked", async () => {
    const { order, size } = await placeOrder(2, 5);
    // Such an order never took units, so its row says it holds none.
    await db
      .update(orders)
      .set({ stockReserved: false })
      .where(eq(orders.id, order.id));

    await orderService.update(order.id, { status: "cancelled" });

    expect(await stockOf(size.id)).toBe(3);
  });

  it("takes the order out of the doctor's month and out of revenue", async () => {
    const { size } = await addProduct({ price: "1000.00" });
    const shopper = await addShopper([{ sizeId: size.id, quantity: 2 }]);
    await approveDoctor(shopper.userId, 10);
    const order = await orderService.create(shopper);
    expect((await adminService.getDashboardStats()).recentRevenue).toBe(1850);

    await orderService.update(order.id, { status: "cancelled" });

    expect(await db.select().from(doctorMonthlyUsage)).toMatchObject([
      { piecesOrdered: 0, discountTotal: "0.00" },
    ]);
    expect((await adminService.getDashboardStats()).recentRevenue).toBe(0);
  });
});

describe("money from an order that was paid and then cancelled", () => {
  it("leaves the total revenue", async () => {
    const { order } = await placeOrder(1, 5);
    await orderService.update(order.id, { status: "shipped", paymentStatus: "paid" });
    expect((await adminService.getDashboardStats()).totalRevenue).toBe(350);

    await orderService.update(order.id, { status: "cancelled" });

    expect((await adminService.getDashboardStats()).totalRevenue).toBe(0);
  });
});

describe("which status can follow which", () => {
  const moves = ORDER_STATUSES.flatMap((from) =>
    ORDER_STATUSES.filter((to) => to !== from).map((to) => [from, to] as const)
  );

  it.each(moves.filter(([from, to]) => canChangeStatus(from, to)))(
    "%s -> %s is allowed",
    async (from, to) => {
      const { order } = await placeOrder();
      await setStatus(order.id, from);

      expect(await orderService.update(order.id, { status: to })).toMatchObject({
        status: to,
      });
    }
  );

  it.each(moves.filter(([from, to]) => !canChangeStatus(from, to)))(
    "%s -> %s is refused and changes nothing",
    async (from, to) => {
      const { order, size } = await placeOrder(2, 5);
      await setStatus(order.id, from);

      await expect(
        orderService.update(order.id, { status: to, trackingNumber: "T-1" })
      ).rejects.toBeInstanceOf(StatusChangeError);

      expect(await orderService.getById(order.id)).toMatchObject({
        status: from,
        trackingNumber: null,
      });
      expect(await stockOf(size.id)).toBe(3);
    }
  );
});

describe("other changes", () => {
  it("saves a tracking number without moving the order", async () => {
    const { order } = await placeOrder();

    // What the admin page sends: the current status along with the number.
    const updated = await orderService.update(order.id, {
      status: "pending",
      trackingNumber: "EG-123",
    });

    expect(updated).toMatchObject({ status: "pending", trackingNumber: "EG-123" });
  });

  it("returns null for an order that does not exist", async () => {
    expect(
      await orderService.update("00000000-0000-4000-8000-000000000000", {
        status: "confirmed",
      })
    ).toBeNull();
  });
});

describe("what the shop needs to deliver", () => {
  it("shows the name and phone typed at checkout, not the account's", async () => {
    const { size } = await addProduct();
    const shopper = await addShopper([{ sizeId: size.id, quantity: 1 }]);
    await orderService.create({
      ...shopper,
      customerName: "منى تجريبي",
      customerPhone: "01000000000",
    });

    expect(await adminService.getAllOrders()).toMatchObject([
      { customerName: "منى تجريبي", customerPhone: "01000000000" },
    ]);
  });
});
