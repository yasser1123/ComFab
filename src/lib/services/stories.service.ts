import { cache } from "react";
import { z } from "zod";
import { db } from "@/lib/db";
import { successStories, categories } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";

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

/**
 * Raised when a story would be published without recorded patient consent.
 *
 * These records carry identifiable clinical material — before/after
 * photographs, patient names, quotes. `consent_given` is the field that says
 * publishing them is permitted, so it is a precondition of publishing, not a
 * label attached afterwards.
 */
export class ConsentRequiredError extends Error {
  readonly status = 422;

  constructor() {
    super("A success story cannot be published without recorded patient consent");
    this.name = "ConsentRequiredError";
  }
}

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
    if ((data.status ?? "draft") === "published" && !data.consentGiven) {
      throw new ConsentRequiredError();
    }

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
    // Publishing is a state the story ends up in, not only a field being set,
    // so resolve the effective status and consent from the update merged over
    // what is already stored.
    if (data.status === "published" || data.consentGiven === false) {
      const [current] = await db
        .select({
          status: successStories.status,
          consentGiven: successStories.consentGiven,
        })
        .from(successStories)
        .where(eq(successStories.id, id))
        .limit(1);

      if (current) {
        const nextStatus = data.status ?? current.status;
        const nextConsent = data.consentGiven ?? current.consentGiven;

        if (nextStatus === "published" && !nextConsent) {
          throw new ConsentRequiredError();
        }
      }
    }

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

/**
 * A story as the shop shows it, or null if there is none or it is not published.
 *
 * Once per request, however many callers ask. Postgres refuses an id that is not
 * a UUID with an error, so that is answered here: it is a missing story, not a
 * failure. Real failures are passed on, or search engines would be told that
 * every story is gone.
 */
export const getPublishedStory = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null;
  const story = await successStoriesService.getById(id);
  return story?.status === "published" ? story : null;
});
