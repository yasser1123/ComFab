/**
 * The server dies in the middle of an order.
 *
 * Another connection holds a table the order needs, which stops the order at a
 * known point. Then the process placing it is killed, with no chance to clean
 * up. Nothing of the order may be left, and the shop must carry on.
 */

import { spawn } from "node:child_process";
import { once } from "node:events";
import { sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db, pool } from "@/lib/db";
import { addresses } from "@/lib/db/schema";
import { orderService } from "@/lib/services/order.service";
import {
  addProduct,
  addShopper,
  cartContents,
  emptyDatabase,
  sales,
  stockOf,
  waitUntil,
} from "./helpers";

beforeEach(emptyDatabase);

async function isWaitingToWrite(table: string) {
  const { rows } = await db.execute<{ n: number }>(sql`
    select count(*)::int as n from pg_stat_activity
    where wait_event_type = 'Lock' and query ilike ${`insert into "${table}"%`}
  `);
  return rows[0].n > 0;
}

/** Backends of this test database, other than the one asking. */
async function otherTransactions() {
  const { rows } = await db.execute<{ n: number }>(sql`
    select count(*)::int as n from pg_stat_activity
    where datname = current_database() and pid <> pg_backend_pid()
      and xact_start is not null
  `);
  return rows[0].n;
}

describe("the server is killed while an order is being written", () => {
  it.each([
    ["addresses", "the stock is taken and nothing else is written"],
    ["orders", "the stock and the address are written"],
    ["order_items", "the order exists but has no items yet"],
  ])("leaves nothing behind when stopped at %s: %s", async (table) => {
    const { size } = await addProduct({ stock: 5 });
    const shopper = await addShopper([{ sizeId: size.id, quantity: 2 }]);
    const order = {
      userId: shopper.userId,
      cartId: shopper.cartId,
      shippingAddress: { line1: "2 New Street", city: "Giza" },
      idempotencyKey: `crash-${table}`,
    };

    const blocker = await pool.connect();
    try {
      await blocker.query("begin");
      await blocker.query(`lock table ${table} in exclusive mode`);

      const server = spawn(
        process.execPath,
        [
          "--import",
          "tsx",
          "__tests__/integration/fixtures/place-order.ts",
          JSON.stringify(order),
        ],
        { env: process.env, stdio: "pipe" }
      );
      const died = once(server, "exit");

      await waitUntil(() => isWaitingToWrite(table), `a write to ${table}`);
      server.kill("SIGKILL");
      await died;
    } finally {
      await blocker.query("rollback");
      blocker.release();
    }
    await waitUntil(async () => (await otherTransactions()) === 0, "the rollback");

    expect(await sales()).toEqual({ orders: 0, lines: 0, units: 0 });
    expect(await stockOf(size.id)).toBe(5);
    expect(await db.select().from(addresses)).toHaveLength(1);
    expect(await cartContents(shopper.cartId)).toEqual([
      { sizeId: size.id, quantity: 2 },
    ]);

    // The shopper tries again, with the same key, and it simply works.
    const retried = await orderService.create(order);
    expect(retried.replayed).toBe(false);
    expect(await sales()).toEqual({ orders: 1, lines: 1, units: 2 });
    expect(await stockOf(size.id)).toBe(3);
  });
});
