import { db } from "@/lib/db";
import { products, productSizes, productTags, categories } from "@/lib/db/schema";
import { eq, and, ilike, gte, lte, desc, asc, count } from "drizzle-orm";
import type { ProductListQuery } from "@/lib/validators";

export const productService = {
  async list(params: ProductListQuery) {
    const { page, limit, category, search, minPrice, maxPrice, sortBy, status } = params;
    const offset = (page - 1) * limit;

    const conditions = [];

    if (status === "active") {
      conditions.push(eq(products.isActive, true));
    }

    if (category) {
      const [cat] = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, category))
        .limit(1);
      if (cat) conditions.push(eq(products.categoryId, cat.id));
    }

    if (search) {
      conditions.push(ilike(products.name, `%${search}%`));
    }

    if (minPrice !== undefined) {
      conditions.push(gte(products.basePrice, String(minPrice)));
    }

    if (maxPrice !== undefined) {
      conditions.push(lte(products.basePrice, String(maxPrice)));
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

  async getBySlug(slug: string) {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);

    if (!product) return null;

    const [sizes, tags] = await Promise.all([
      db
        .select()
        .from(productSizes)
        .where(and(eq(productSizes.productId, product.id), eq(productSizes.isActive, true))),
      db.select().from(productTags).where(eq(productTags.productId, product.id)),
    ]);

    return { ...product, sizes, tags };
  },
};
