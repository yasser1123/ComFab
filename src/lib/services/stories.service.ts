import { db } from "@/lib/db";
import { successStories, categories } from "@/lib/db/schema";
import { eq, desc, and, isNull, or } from "drizzle-orm";

export type StoryStatus = "draft" | "published" | "archived";

export interface CreateStoryInput {
  title: string;
  titleAr: string;
  excerpt?: string;
  excerptAr?: string;
  fullStory?: string;
  fullStoryAr?: string;
  beforeImages?: string[];
  afterImages?: string[];
  patientName?: string;
  isAnonymous?: boolean;
  patientQuote?: string;
  patientQuoteAr?: string;
  categoryId?: string;
  productSlugs?: string[];
  status?: StoryStatus;
  consentGiven?: boolean;
  sortOrder?: number;
  treatmentDate?: Date;
}

export type UpdateStoryInput = Partial<CreateStoryInput>;

export const successStoriesService = {
  async list(params: { categoryId?: string; status?: StoryStatus } = {}) {
    const conditions = [];

    if (params.status) {
      conditions.push(eq(successStories.status, params.status));
    }
    if (params.categoryId) {
      conditions.push(eq(successStories.categoryId, params.categoryId));
    }

    const rows = await db
      .select({
        story: successStories,
        category: {
          id: categories.id,
          name: categories.name,
          nameAr: categories.nameAr,
          slug: categories.slug,
        },
      })
      .from(successStories)
      .leftJoin(categories, eq(successStories.categoryId, categories.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(successStories.sortOrder, desc(successStories.createdAt));

    return rows.map((r) => ({ ...r.story, category: r.category }));
  },

  async getById(id: string) {
    const rows = await db
      .select({
        story: successStories,
        category: {
          id: categories.id,
          name: categories.name,
          nameAr: categories.nameAr,
          slug: categories.slug,
        },
      })
      .from(successStories)
      .leftJoin(categories, eq(successStories.categoryId, categories.id))
      .where(eq(successStories.id, id))
      .limit(1);

    return rows[0] ? { ...rows[0].story, category: rows[0].category } : null;
  },

  async create(data: CreateStoryInput) {
    const [story] = await db
      .insert(successStories)
      .values({
        title: data.title,
        titleAr: data.titleAr,
        excerpt: data.excerpt,
        excerptAr: data.excerptAr,
        fullStory: data.fullStory,
        fullStoryAr: data.fullStoryAr,
        beforeImages: data.beforeImages ?? [],
        afterImages: data.afterImages ?? [],
        patientName: data.patientName,
        isAnonymous: data.isAnonymous ?? true,
        patientQuote: data.patientQuote,
        patientQuoteAr: data.patientQuoteAr,
        categoryId: data.categoryId,
        productSlugs: data.productSlugs ?? [],
        status: data.status ?? "draft",
        consentGiven: data.consentGiven ?? false,
        sortOrder: data.sortOrder ?? 0,
        treatmentDate: data.treatmentDate,
      })
      .returning();
    return story;
  },

  async update(id: string, data: UpdateStoryInput) {
    const [story] = await db
      .update(successStories)
      .set({
        ...(data.title !== undefined && { title: data.title }),
        ...(data.titleAr !== undefined && { titleAr: data.titleAr }),
        ...(data.excerpt !== undefined && { excerpt: data.excerpt }),
        ...(data.excerptAr !== undefined && { excerptAr: data.excerptAr }),
        ...(data.fullStory !== undefined && { fullStory: data.fullStory }),
        ...(data.fullStoryAr !== undefined && { fullStoryAr: data.fullStoryAr }),
        ...(data.beforeImages !== undefined && { beforeImages: data.beforeImages }),
        ...(data.afterImages !== undefined && { afterImages: data.afterImages }),
        ...(data.patientName !== undefined && { patientName: data.patientName }),
        ...(data.isAnonymous !== undefined && { isAnonymous: data.isAnonymous }),
        ...(data.patientQuote !== undefined && { patientQuote: data.patientQuote }),
        ...(data.patientQuoteAr !== undefined && { patientQuoteAr: data.patientQuoteAr }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.productSlugs !== undefined && { productSlugs: data.productSlugs }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.consentGiven !== undefined && { consentGiven: data.consentGiven }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
        ...(data.treatmentDate !== undefined && { treatmentDate: data.treatmentDate }),
        updatedAt: new Date(),
      })
      .where(eq(successStories.id, id))
      .returning();
    return story ?? null;
  },

  async delete(id: string) {
    await db.delete(successStories).where(eq(successStories.id, id));
  },

  async getPublished(categoryId?: string) {
    return this.list({ status: "published", categoryId });
  },
};
