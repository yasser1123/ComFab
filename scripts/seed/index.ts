/**
 * Fill a database with the demo catalogue.
 *
 *   npm run db:seed                          catalogue only
 *   npm run db:seed -- --with-test-accounts  and accounts to sign in with
 *
 * Safe to run again: what exists already is left as it is.
 *
 * Refuses a database that is not on this machine, because demo products do not
 * belong in a real shop. Pass --allow-remote if that is really what you want.
 * Test accounts are never created there, whatever is passed.
 */

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import * as schema from "../../src/lib/db/schema";
import { isLocalDatabase } from "../lib/local-postgres";
import { loadEnv } from "../lib/load-env";
import { CATALOGUE, DOCTOR_TIER } from "./catalogue";
import { RUSH_SHOPPERS, TEST_ACCOUNTS, TEST_PASSWORD } from "./test-accounts";

type Db = ReturnType<typeof drizzle<typeof schema>>;

const picture = (name: string) => `/catalogue/${name}.webp`;

async function seedCatalogue(db: Db) {
  let added = 0;

  // The listing shows the newest first. Going backwards puts the products in the
  // order they have in the catalogue file.
  let createdAt = Date.now();

  for (const [sortOrder, { products, ...category }] of CATALOGUE.entries()) {
    await db
      .insert(schema.categories)
      .values({
        slug: category.slug,
        name: category.name,
        nameAr: category.nameAr,
        descriptionAr: category.descriptionAr,
        imageUrl: picture(category.cover),
        sortOrder,
        status: category.comingSoonAr ? "under_development" : "active",
        comingSoonMessageAr: category.comingSoonAr,
      })
      .onConflictDoNothing({ target: schema.categories.slug });

    const [{ id: categoryId }] = await db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .where(eq(schema.categories.slug, category.slug));

    for (const product of products) {
      const [created] = await db
        .insert(schema.products)
        .values({
          categoryId,
          slug: product.slug,
          name: product.name,
          nameAr: product.nameAr,
          shortDescriptionAr: product.shortDescriptionAr,
          descriptionAr: product.descriptionAr,
          basePrice: product.price,
          sku: product.sku,
          images: [picture(product.slug)],
          createdAt: new Date((createdAt -= 1000)),
        })
        .onConflictDoNothing()
        .returning({ id: schema.products.id });

      if (!created) continue;
      added++;

      await db.insert(schema.productSizes).values(
        product.sizes.map((size) => ({
          productId: created.id,
          sizeLabel: size.label,
          priceModifier: size.extra ?? "0",
          stockQuantity: size.stock,
          sku: `${product.sku}-${size.label}`,
        }))
      );
      await db
        .insert(schema.productTags)
        .values(product.tags.map((tag) => ({ productId: created.id, tag })));
    }
  }

  const [tier] = await db
    .select({ id: schema.doctorDiscountTiers.id })
    .from(schema.doctorDiscountTiers)
    .limit(1);
  if (!tier) {
    await db
      .insert(schema.doctorDiscountTiers)
      .values({ ...DOCTOR_TIER, isDefault: true });
  }

  return added;
}

async function seedTestAccounts(db: Db) {
  // A low cost on purpose: the password is in this repository, and twenty-three
  // accounts should not take ten seconds.
  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 4);
  const { admin, shopper, doctor } = TEST_ACCOUNTS;

  await db
    .insert(schema.users)
    .values([
      { ...admin, passwordHash, role: "admin" as const },
      { ...doctor, passwordHash, role: "doctor" as const },
      ...[shopper, ...RUSH_SHOPPERS].map((account) => ({
        ...account,
        passwordHash,
        role: "customer" as const,
      })),
    ])
    .onConflictDoNothing({ target: schema.users.email });

  const [user] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, doctor.email));
  const [tier] = await db
    .select({ id: schema.doctorDiscountTiers.id })
    .from(schema.doctorDiscountTiers)
    .where(eq(schema.doctorDiscountTiers.isDefault, true));

  await db
    .insert(schema.doctorProfiles)
    .values({
      userId: user.id,
      medicalLicenseNumber: "TEST-0001",
      specialization: "بيانات تجريبية",
      medicalIdUrl: "https://example.com/not-a-real-document.png",
      verificationStatus: "approved",
      discountTierId: tier.id,
    })
    .onConflictDoNothing();
}

async function main() {
  loadEnv();
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");

  const withAccounts = process.argv.includes("--with-test-accounts");
  const local = isLocalDatabase(url);

  if (!local && withAccounts) {
    throw new Error(
      "Test accounts have a public password, so they are only created in a local database."
    );
  }
  if (!local && !process.argv.includes("--allow-remote")) {
    throw new Error(
      "DATABASE_URL is not on this machine. Demo data does not belong in a real shop. Pass --allow-remote if you are sure."
    );
  }

  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    // All or nothing, so a failed run can simply be run again.
    await drizzle(client, { schema }).transaction(async (tx) => {
      const added = await seedCatalogue(tx as unknown as Db);
      console.log(`Catalogue: ${added} products added.`);
      if (withAccounts) {
        await seedTestAccounts(tx as unknown as Db);
        console.log(
          `Test accounts: ${Object.values(TEST_ACCOUNTS)
            .map((account) => account.email)
            .join(", ")}. Password in scripts/seed/test-accounts.ts.`
        );
      }
    });
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
