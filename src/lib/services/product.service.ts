import { cache } from "react";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { products, productSizes, productTags, categories } from "@/lib/db/schema";
import { eq, and, or, ilike, gte, lte, desc, asc, count, exists, sql } from "drizzle-orm";
import type { ProductListQuery, CreateProductInput, UpdateProductInput } from "@/lib/validators";

// Cached category slug → id resolver (300s TTL, invalidated on category mutations)
const getCategoryIdBySlug = unstable_cache(
  async (slug: string) => {
    const [cat] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);
    return cat?.id ?? null;
  },
  ["category-id-by-slug"],
  { revalidate: 300, tags: ["categories"] }
);

/** Distinct active size labels across the catalogue, for the filter sidebar. */
const getSizeLabels = unstable_cache(
  async () => {
    const rows = await db
      .selectDistinct({ label: productSizes.sizeLabel })
      .from(productSizes)
      .where(eq(productSizes.isActive, true))
      .orderBy(productSizes.sizeLabel);

    return rows.map((row) => row.label);
  },
  ["product-size-labels"],
  { revalidate: 300, tags: ["products"] }
);

/** The row alone, once per request however many callers ask for it. */
const getActiveProduct = cache(async (slug: string) => {
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.isActive, true)))
    .limit(1);

  return product ?? null;
});

/** Fewer units left than were to be taken away. Nothing was changed. */
export class NotEnoughStockError extends Error {
  readonly available: number;

  constructor(available: number) {
    super(`Cannot take away that many: only ${available} left`);
    this.name = "NotEnoughStockError";
    this.available = available;
  }
}

export const productService = {
  listSizeLabels: getSizeLabels,

  async list(params: ProductListQuery) {
    const { page, limit, category, search, minPrice, maxPrice, sortBy, status, size } =
      params;
    const offset = (page - 1) * limit;

    const conditions = [];

    if (status === "active") {
      conditions.push(eq(products.isActive, true));
    }

    if (category) {
      const catId = await getCategoryIdBySlug(category);
      if (catId) conditions.push(eq(products.categoryId, catId));
    }

    if (search) {
      conditions.push(
        or(
          ilike(products.name, `%${search}%`),
          ilike(products.nameAr, `%${search}%`)
        )!
      );
    }

    if (minPrice !== undefined) {
      conditions.push(gte(products.basePrice, String(minPrice)));
    }

    if (maxPrice !== undefined) {
      conditions.push(lte(products.basePrice, String(maxPrice)));
    }

    if (size) {
      // Products offering this size, in an active variant. EXISTS rather than a
      // join so a product with several matching sizes is not duplicated in the
      // result or double-counted by the paging total.
      conditions.push(
        exists(
          db
            .select({ one: sql`1` })
            .from(productSizes)
            .where(
              and(
                eq(productSizes.productId, products.id),
                eq(productSizes.sizeLabel, size),
                eq(productSizes.isActive, true)
              )
            )
        )
      );
    }

    const orderBy =
      sortBy === "price_asc"
        ? asc(products.basePrice)
        : sortBy === "price_desc"
        ? desc(products.basePrice)
        : desc(products.createdAt);

    const [rows, [{ total }]] = await Promise.all([
      db
        .select({
          id: products.id,
          name: products.name,
          nameAr: products.nameAr,
          slug: products.slug,
          shortDescription: products.shortDescription,
          shortDescriptionAr: products.shortDescriptionAr,
          basePrice: products.basePrice,
          images: products.images,
          isActive: products.isActive,
          createdAt: products.createdAt,
          categoryId: products.categoryId,
        })
        .from(products)
        .where(conditions.length ? and(...conditions) : undefined)
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset),
      db
        .select({ total: count() })
        .from(products)
        .where(conditions.length ? and(...conditions) : undefined),
    ]);

    return {
      data: rows,
      pagination: {
        page,
        limit,
        total: Number(total),
        pages: Math.ceil(Number(total) / limit),
      },
    };
  },

  /**
   * Public product lookup. Memoised per request with React `cache()`.
   *
   * Only returns active products. `is_active: false` is how an admin
   * unpublishes something, and without this filter the direct URL kept
   * serving it — with a working add-to-cart button — after it disappeared
   * from every listing. Admin reads go through `getById`, which deliberately
   * has no such filter.
   *
   * The page calls this twice — once in `generateMetadata` and once in the
   * component body — which was six Neon round trips per product view, since
   * each call fans out to product, sizes and tags. `cache()` dedupes within a
   * single request. It is deliberately not `unstable_cache`: this returns
   * stock levels, which must not be shared across requests.
   */
  getBySlug: cache(async (slug: string) => {
    const product = await getActiveProduct(slug);
    if (!product) return null;

    const [sizes, tags] = await Promise.all([
      db
        .select()
        .from(productSizes)
        .where(and(eq(productSizes.productId, product.id), eq(productSizes.isActive, true))),
      db.select().from(productTags).where(eq(productTags.productId, product.id)),
    ]);

    return { ...product, sizes, tags };
  }),

  /**
   * Whether the shop shows this product.
   *
   * One query by a unique index, shared with getBySlug on the same request. It
   * has to stay this small: Next also runs it for every product link that
   * scrolls into view, to have the page's skeleton ready for the click.
   */
  async isListed(slug: string) {
    return (await getActiveProduct(slug)) !== null;
  },

  /**
   * Admin: list all products with category info (no active filter).
   */
  async listAdmin(params: { page: number; limit: number; search?: string; categoryId?: string }) {
    const { page, limit, search, categoryId } = params;
    const offset = (page - 1) * limit;

    const conditions = [];

    if (search) {
      conditions.push(ilike(products.name, `%${search}%`));
    }

    if (categoryId) {
      conditions.push(eq(products.categoryId, categoryId));
    }

    const whereClause = conditions.length ? and(...conditions) : undefined;

    const [rows, [{ total }]] = await Promise.all([
      db
        .select({
          id: products.id,
          name: products.name,
          nameAr: products.nameAr,
          slug: products.slug,
          shortDescription: products.shortDescription,
          basePrice: products.basePrice,
          sku: products.sku,
          images: products.images,
          isActive: products.isActive,
          sizingCustomizable: products.sizingCustomizable,
          createdAt: products.createdAt,
          categoryId: products.categoryId,
          categoryName: categories.name,
          categoryNameAr: categories.nameAr,
        })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(whereClause)
        .orderBy(desc(products.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ total: count() })
        .from(products)
        .where(whereClause),
    ]);

    return {
      data: rows,
      pagination: {
        page,
        limit,
        total: Number(total),
        pages: Math.ceil(Number(total) / limit),
      },
    };
  },

  /**
   * Admin: get a single product by id (with sizes and tags).
   */
  async getById(id: string) {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!product) return null;

    const [sizes, tags] = await Promise.all([
      // In a fixed order: Postgres moves a row when it is updated, and every
      // order updates one.
      db
        .select()
        .from(productSizes)
        .where(eq(productSizes.productId, product.id))
        .orderBy(asc(productSizes.sizeLabel), asc(productSizes.sku)),
      db.select().from(productTags).where(eq(productTags.productId, product.id)),
    ]);

    return { ...product, sizes, tags };
  },

  /**
   * Admin: create a new product.
   */
  async create(input: CreateProductInput & {
    sizes?: { sizeLabel: string; sizeType?: "standard" | "custom"; priceModifier?: string; stockQuantity?: number; sku: string }[];
    tags?: string[];
  }) {
    const { sizes, tags, ...productData } = input;

    // All of it or none: a duplicate size SKU used to leave a product with no
    // sizes behind, and saving again then failed on its slug.
    return db.transaction(async (tx) => {
      const [newProduct] = await tx
        .insert(products)
        .values({
          name: productData.name,
          nameAr: productData.nameAr,
          slug: productData.slug,
          categoryId: productData.categoryId,
          description: productData.description,
          descriptionAr: productData.descriptionAr,
          shortDescription: productData.shortDescription,
          shortDescriptionAr: productData.shortDescriptionAr,
          basePrice: String(productData.basePrice),
          sku: productData.sku,
          images: productData.images ?? [],
          isActive: productData.isActive ?? true,
          sizingCustomizable: productData.sizingCustomizable ?? false,
          metadata: productData.metadata,
        })
        .returning();

      // Insert sizes if provided
      if (sizes && sizes.length > 0) {
        await tx.insert(productSizes).values(
          sizes.map((s) => ({
            productId: newProduct.id,
            sizeLabel: s.sizeLabel,
            sizeType: s.sizeType ?? ("standard" as const),
            priceModifier: s.priceModifier ?? "0",
            stockQuantity: s.stockQuantity ?? 0,
            sku: s.sku,
          }))
        );
      }

      // Insert tags if provided
      if (tags && tags.length > 0) {
        await tx.insert(productTags).values(
          tags.map((tag) => ({
            productId: newProduct.id,
            tag,
          }))
        );
      }

      return newProduct;
    });
  },

  /**
   * Admin: update an existing product.
   */
  async update(id: string, input: UpdateProductInput) {
    const updateData: Record<string, unknown> = {};

    if (input.name !== undefined) updateData.name = input.name;
    if (input.nameAr !== undefined) updateData.nameAr = input.nameAr;
    if (input.slug !== undefined) updateData.slug = input.slug;
    if (input.categoryId !== undefined) updateData.categoryId = input.categoryId;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.descriptionAr !== undefined) updateData.descriptionAr = input.descriptionAr;
    if (input.shortDescription !== undefined) updateData.shortDescription = input.shortDescription;
    if (input.shortDescriptionAr !== undefined) updateData.shortDescriptionAr = input.shortDescriptionAr;
    if (input.basePrice !== undefined) updateData.basePrice = String(input.basePrice);
    if (input.sku !== undefined) updateData.sku = input.sku;
    if (input.images !== undefined) updateData.images = input.images;
    if (input.isActive !== undefined) updateData.isActive = input.isActive;
    if (input.sizingCustomizable !== undefined) updateData.sizingCustomizable = input.sizingCustomizable;
    if (input.metadata !== undefined) updateData.metadata = input.metadata;

    updateData.updatedAt = new Date();

    const [updated] = await db
      .update(products)
      .set(updateData)
      .where(eq(products.id, id))
      .returning();

    return updated ?? null;
  },

  /**
   * Admin: add units to a size, or take some away with a negative change.
   *
   * Takes the change and not the new total, which would undo every order placed
   * since the admin opened the page. The check and the change are one statement:
   * Postgres holds the row while it runs, so an order for the same size waits and
   * then counts from the new number.
   *
   * Returns null when there is no such size.
   */
  async changeStock(sizeId: string, change: number) {
    const after = sql`${productSizes.stockQuantity} + ${change}`;

    const [changed] = await db
      .update(productSizes)
      .set({ stockQuantity: after })
      .where(and(eq(productSizes.id, sizeId), sql`${after} >= 0`))
      .returning();
    if (changed) return changed;

    // Nothing matched: either there is no such size, or it has too few.
    const [size] = await db
      .select({ available: productSizes.stockQuantity })
      .from(productSizes)
      .where(eq(productSizes.id, sizeId));
    if (!size) return null;
    throw new NotEnoughStockError(size.available);
  },

  /**
   * Admin: delete a product (cascades to sizes and tags via DB constraints).
   */
  async remove(id: string) {
    // Sizes and tags have onDelete: cascade, so this suffices
    const [deleted] = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

    return deleted ?? null;
  },
};
