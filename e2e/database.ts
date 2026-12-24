import { Pool } from "pg";
import { isLocalDatabase } from "../scripts/lib/local-postgres";

/**
 * The shop's database, for arranging what a test needs and for checking what the
 * shop really stored. Local only: these tests change stock and prices.
 */
const url = process.env.DATABASE_URL;
if (!url || !isLocalDatabase(url)) {
  throw new Error(
    "The end-to-end tests need DATABASE_URL to be a database on this machine. Run `npm run db:local` first."
  );
}

const pool = new Pool({ connectionString: url, max: 2, allowExitOnIdle: true });

export async function query<Row extends object>(
  text: string,
  values: unknown[] = []
): Promise<Row[]> {
  return (await pool.query<Row>(text, values)).rows;
}

const SIZE = `
  from products p
  where s.product_id = p.id and p.slug = $1 and s.size_label = $2`;

export async function getSize(slug: string, label: string) {
  const [size] = await query<{ id: string; stock: number }>(
    `select s.id, s.stock_quantity as stock
     from product_sizes s join products p on p.id = s.product_id
     where p.slug = $1 and s.size_label = $2`,
    [slug, label]
  );
  return size;
}

export async function setStock(slug: string, label: string, stock: number) {
  await query(`update product_sizes s set stock_quantity = $3 ${SIZE}`, [
    slug,
    label,
    stock,
  ]);
}

export async function setPrice(slug: string, price: string) {
  await query("update products set base_price = $2 where slug = $1", [slug, price]);
}

export async function ordersOf(email: string) {
  return query<{
    id: string;
    order_number: string;
    status: string;
    subtotal: string;
    discount_total: string;
    shipping_cost: string;
    total: string;
    customer_name: string;
    customer_phone: string;
    city: string;
  }>(
    `select o.*, a.city
     from orders o
     join users u on u.id = o.user_id
     left join addresses a on a.id = o.shipping_address_id
     where u.email = $1 order by o.created_at`,
    [email]
  );
}
