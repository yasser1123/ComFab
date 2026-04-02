import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { eq, isNull, count, and } from "drizzle-orm";

export const categoryService = {
  async listRoots(status?: "active" | "under_development" | "inactive" | "all") {
    const conditions = [isNull(categories.parentId)];
    if (status && status !== "all") {
      conditions.push(eq(categories.status, status));
    }

    const rows = await db
      .select()
      .from(categories)
      .where(and(...conditions))
      .orderBy(categories.sortOrder);

    return rows;
  },

  async getBySlug(slug: string) {
    const [cat] = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);

    if (!cat) return null;

    const children = await db
      .select()
      .from(categories)
      .where(eq(categories.parentId, cat.id))
      .orderBy(categories.sortOrder);

    const [{ total }] = await db
      .select({ total: count() })
      .from(products)
      .where(and(eq(products.categoryId, cat.id), eq(products.isActive, true)));

    return { ...cat, children, productCount: Number(total) };
  },

  async listAll() {
    return db.select().from(categories).orderBy(categories.sortOrder);
  },
};
