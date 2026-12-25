import { randomUUID } from "node:crypto";
import { count, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  addresses,
  cartItems,
  carts,
  categories,
  doctorDiscountTiers,
  doctorProfiles,
  orderItems,
  orders,
  products,
  productSizes,
  users,
} from "@/lib/db/schema";

/**
 * Empty every table, so no test depends on what another one left.
 *
 * Deletes rather than truncates: TRUNCATE gives every table and index a new file,
 * which takes over a second here for a handful of rows. "replica" skips the
 * foreign keys, so the order does not matter.
 */
export async function emptyDatabase() {
  await db.execute(sql`
    do $$ declare t text; begin
      set local session_replication_role = replica;
      for t in select tablename from pg_tables where schemaname = 'public' loop
        execute format('delete from %I', t);
      end loop;
    end $$
  `);
}

/** A product with one size, or several, each with its own stock. */
export async function addProduct(
  options: {
    price?: string;
    stock?: number;
    sizes?: { label?: string; stock: number; priceModifier?: string }[];
    isActive?: boolean;
  } = {}
) {
  const key = randomUUID().slice(0, 8);

  const [category] = await db
    .insert(categories)
    .values({ name: "Sleeves", nameAr: "أكمام", slug: `sleeves-${key}` })
    .returning();

  const [product] = await db
    .insert(products)
    .values({
      categoryId: category.id,
      name: "Arm sleeve",
      nameAr: "كم ضاغط",
      slug: `arm-sleeve-${key}`,
      sku: `SLV-${key}`,
      basePrice: options.price ?? "300.00",
      isActive: options.isActive ?? true,
    })
    .returning();

  const sizes = await db
    .insert(productSizes)
    .values(
      (options.sizes ?? [{ stock: options.stock ?? 10 }]).map((size, i) => ({
        productId: product.id,
        sizeLabel: size.label ?? "M",
        priceModifier: size.priceModifier ?? "0",
        stockQuantity: size.stock,
        sku: `SLV-${key}-${i}`,
      }))
    )
    .returning();

  return { product, sizes, size: sizes[0] };
}

/** A signed-up customer with a saved address and these things in the cart. */
export async function addShopper(
  lines: { sizeId: string; quantity: number }[] = []
) {
  const [user] = await db
    .insert(users)
    .values({
      email: `shopper-${randomUUID()}@example.com`,
      firstName: "Test",
      lastName: "Shopper",
    })
    .returning();

  const [address] = await db
    .insert(addresses)
    .values({ userId: user.id, line1: "1 Example Street", city: "Cairo" })
    .returning();

  const [cart] = await db.insert(carts).values({ userId: user.id }).returning();

  if (lines.length > 0) {
    await db
      .insert(cartItems)
      .values(lines.map((line) => ({ ...line, cartId: cart.id })));
  }

  return { userId: user.id, cartId: cart.id, shippingAddressId: address.id };
}

/** Approve this customer as a doctor on a flat wholesale discount. */
export async function approveDoctor(userId: string, discountPercent: number) {
  const [tier] = await db
    .insert(doctorDiscountTiers)
    .values({
      name: "Clinic",
      tiers: [{ minQuantity: 1, maxQuantity: null, discountPercent }],
    })
    .returning();

  const [profile] = await db
    .insert(doctorProfiles)
    .values({
      userId,
      medicalLicenseNumber: `LIC-${randomUUID()}`,
      specialization: "Test",
      medicalIdUrl: "https://example.com/id.png",
      verificationStatus: "approved",
      discountTierId: tier.id,
    })
    .returning();

  return profile;
}

export async function stockOf(sizeId: string) {
  const [row] = await db
    .select({ stock: productSizes.stockQuantity })
    .from(productSizes)
    .where(eq(productSizes.id, sizeId));
  return row.stock;
}

export async function cartContents(cartId: string) {
  return db
    .select({ sizeId: cartItems.sizeId, quantity: cartItems.quantity })
    .from(cartItems)
    .where(eq(cartItems.cartId, cartId));
}

/** Everything the shop has recorded as sold. */
export async function sales() {
  const [[orderRow], [itemRow], [unitRow]] = await Promise.all([
    db.select({ n: count() }).from(orders),
    db.select({ n: count() }).from(orderItems),
    db
      .select({ n: sql<number>`coalesce(sum(quantity), 0)::int` })
      .from(orderItems),
  ]);
  return { orders: orderRow.n, lines: itemRow.n, units: unitRow.n };
}

/** Run everything at once and sort what came back into kept and refused. */
export async function allAtOnce<T>(tasks: (() => Promise<T>)[]) {
  const results = await Promise.allSettled(tasks.map((task) => task()));

  return {
    kept: results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])),
    refused: results.flatMap((r) =>
      r.status === "rejected" ? [r.reason as Error] : []
    ),
  };
}

export async function waitUntil(
  condition: () => Promise<boolean>,
  what: string,
  timeoutMs = 20_000
) {
  const deadline = Date.now() + timeoutMs;
  while (!(await condition())) {
    if (Date.now() > deadline) throw new Error(`Timed out waiting: ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}
