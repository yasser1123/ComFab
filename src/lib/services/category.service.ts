import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { eq, isNull, count, and } from "drizzle-orm";

export const categoryService = {
  listRoots: unstable_cache(
    async (status?: "active" | "under_development" | "inactive" | "all") => {
      const conditions = [isNull(categories.parentId)];
      if (status && status !== "all") {
        conditions.push(eq(categories.status, status));
      }
      return db
        .select()
        .from(categories)
        .where(and(...conditions))
        .orderBy(categories.sortOrder);
    },
    ["category-roots"],
    { revalidate: 300, tags: ["categories"] }
  ),

  getBySlug: unstable_cache(
    async (slug: string) => {
      const [cat] = await db
        .select()
        .from(categories)
        .where(eq(categories.slug, slug))
        .limit(1);

      if (!cat) return null;

      const [children, [{ total }]] = await Promise.all([
        db
          .select()
          .from(categories)
          .where(eq(categories.parentId, cat.id))
          .orderBy(categories.sortOrder),
        db
          .select({ total: count() })
          .from(products)
          .where(and(eq(products.categoryId, cat.id), eq(products.isActive, true))),
      ]);

      return { ...cat, children, productCount: Number(total) };
    },
    ["category-by-slug"],
    { revalidate: 300, tags: ["categories"] }
  ),

  listAll: unstable_cache(
    async () => db.select().from(categories).orderBy(categories.sortOrder),
    ["category-all"],
    { revalidate: 300, tags: ["categories"] }
  ),
};
