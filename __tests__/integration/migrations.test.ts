/**
 * The migrations that rewrite rows, run against rows that need rewriting.
 *
 * Every other test starts from an empty database, where these do nothing. The
 * live shop is not empty.
 */

import { readFileSync } from "node:fs";
import { sql } from "drizzle-orm";
import { Client } from "pg";
import { afterAll, beforeAll, expect, it } from "vitest";
import { db } from "@/lib/db";

const NAME = `comfab_migrations_${process.pid}`;
let client: Client;

const journal: { entries: { tag: string }[] } = JSON.parse(
  readFileSync("drizzle/meta/_journal.json", "utf8")
);

async function migrate(from: number, to = journal.entries.length - 1) {
  for (const { tag } of journal.entries.slice(from, to + 1)) {
    const file = readFileSync(`drizzle/${tag}.sql`, "utf8");
    for (const statement of file.split("--> statement-breakpoint")) {
      await client.query(statement);
    }
  }
}

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

beforeAll(async () => {
  await db.execute(sql.raw(`create database ${NAME}`));
  const url = new URL(process.env.DATABASE_URL!);
  url.pathname = `/${NAME}`;
  client = new Client({ connectionString: url.href });
  await client.connect();
});

afterAll(async () => {
  await client.end();
  await db.execute(sql.raw(`drop database ${NAME} with (force)`));
});

it("folds duplicate carts and duplicate lines without losing a single item", async () => {
  await migrate(0, 8);
  await client.query(`
    insert into users (id, email) values ('${id(1)}', 'shopper@example.com');
    insert into categories (id, name, name_ar, slug) values ('${id(2)}', 'c', 'ق', 'c');
    insert into products (id, category_id, name, name_ar, slug, base_price, sku)
      values ('${id(3)}', '${id(2)}', 'p', 'م', 'p', 100, 'p');
    insert into product_sizes (id, product_id, size_label, stock_quantity, sku)
      values ('${id(4)}', '${id(3)}', 'S', 5, 'p-s'), ('${id(5)}', '${id(3)}', 'M', 5, 'p-m');

    -- An order from before stock was tracked.
    insert into orders (id, user_id, order_number, subtotal, total)
      values ('${id(6)}', '${id(1)}', 'CF-OLD', 100, 150);

    -- One shopper with two carts, and a guest with two carts.
    insert into carts (id, user_id, session_id, updated_at) values
      ('${id(11)}', '${id(1)}', null, now() - interval '1 day'),
      ('${id(12)}', '${id(1)}', null, now()),
      ('${id(13)}', null, 'guest', now() - interval '1 day'),
      ('${id(14)}', null, 'guest', now());

    insert into cart_items (cart_id, size_id, quantity) values
      ('${id(11)}', '${id(4)}', 1), ('${id(11)}', '${id(5)}', 2),
      ('${id(12)}', '${id(4)}', 3), ('${id(12)}', '${id(4)}', 4),
      ('${id(13)}', '${id(5)}', 1), ('${id(14)}', '${id(5)}', 1);
  `);

  await migrate(9);

  const { rows } = await client.query(`
    select cart_id, size_id, quantity from cart_items order by cart_id, size_id
  `);
  expect(rows).toEqual([
    { cart_id: id(12), size_id: id(4), quantity: 1 + 3 + 4 },
    { cart_id: id(12), size_id: id(5), quantity: 2 },
    { cart_id: id(14), size_id: id(5), quantity: 2 },
  ]);

  const { rows: orders } = await client.query("select stock_reserved from orders");
  expect(orders).toEqual([{ stock_reserved: false }]);
});
