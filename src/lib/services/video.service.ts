import { cache } from "react";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { educationalVideos } from "@/lib/db/schema";
import { eq, desc, asc } from "drizzle-orm";

export type CreateVideoInput = {
  title: string;
  titleAr: string;
  description?: string | null;
  descriptionAr?: string | null;
  videoUrl: string;
  thumbnailUrl?: string | null;
  categoryId?: string | null;
  videoCategory: "care" | "usage" | "medical" | "general";
  sortOrder?: number;
  isPublished?: boolean;
};

export type UpdateVideoInput = Partial<CreateVideoInput>;

export const videoService = {
  /**
   * Get all videos for admin.
   */
  async getAllAdmin() {
    return db
      .select()
      .from(educationalVideos)
      .orderBy(asc(educationalVideos.sortOrder), desc(educationalVideos.createdAt));
  },

  /**
   * Get all published videos for public (cached 5 min).
   */
  getAllPublished: unstable_cache(
    async () =>
      db
        .select()
        .from(educationalVideos)
        .where(eq(educationalVideos.isPublished, true))
        .orderBy(asc(educationalVideos.sortOrder), desc(educationalVideos.createdAt)),
    ["videos-published"],
    { revalidate: 300, tags: ["videos"] }
  ),

  /**
   * Get a video by ID.
   */
  async getById(id: string) {
    const [video] = await db
      .select()
      .from(educationalVideos)
      .where(eq(educationalVideos.id, id));

    return video ?? null;
  },

  /**
   * Create a new video.
   */
  async create(data: CreateVideoInput) {
    const [video] = await db
      .insert(educationalVideos)
      .values({
        ...data,
        videoCategory: data.videoCategory,
      })
      .returning();

    return video ?? null;
  },

  /**
   * Update a video.
   */
  async update(id: string, data: UpdateVideoInput) {
    const [video] = await db
      .update(educationalVideos)
      .set({
        ...data,
        videoCategory: data.videoCategory,
      })
      .where(eq(educationalVideos.id, id))
      .returning();

    return video ?? null;
  },

  /**
   * Delete a video.
   */
  async delete(id: string) {
    const [deleted] = await db
      .delete(educationalVideos)
      .where(eq(educationalVideos.id, id))
      .returning();

    return deleted ?? null;
  },

  /**
   * Increment view count.
   */
  async incrementViewCount(id: string) {
    const { sql } = await import("drizzle-orm");
    const [updated] = await db
      .update(educationalVideos)
      .set({
        viewCount: sql`${educationalVideos.viewCount} + 1`
      })
      .where(eq(educationalVideos.id, id))
      .returning();

    return updated ?? null;
  }
};

/**
 * A video as the shop shows it, or null if there is none or it is not published.
 * Same rules as getPublishedStory in stories.service.ts.
 */
export const getPublishedVideo = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null;
  const video = await videoService.getById(id);
  return video?.isPublished ? video : null;
});
