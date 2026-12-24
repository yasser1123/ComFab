import { db } from "@/lib/db";
import { analyticsEvents } from "@/lib/db/schema";
import { lt, count, inArray } from "drizzle-orm";

/** Events older than this are pruned. Six months of history for the dashboards. */
export const ANALYTICS_RETENTION_DAYS = 180;

export const analyticsService = {
  /**
   * Delete events older than the retention window.
   *
   * `analytics_events` is append-only, written by an endpoint any anonymous
   * visitor can call, and read only by the admin insights dashboards. Without
   * a retention policy it grows without bound — it is the table most likely to
   * become the largest in this database, and it holds the least durable data.
   *
   * Deleted in batches. Postgres has no LIMIT on DELETE, so each pass selects
   * a bounded set of ids and deletes exactly those. That keeps a first run
   * against a large backlog from becoming one enormous statement on the Neon
   * HTTP driver.
   */
  async pruneOlderThan(days = ANALYTICS_RETENTION_DAYS, batchSize = 5_000) {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    let deleted = 0;

    // Bounded: at most 50 passes per invocation, so a single call cannot run
    // unboundedly long. Whatever remains is picked up by the next run.
    for (let pass = 0; pass < 50; pass++) {
      const doomed = await db
        .select({ id: analyticsEvents.id })
        .from(analyticsEvents)
        .where(lt(analyticsEvents.createdAt, cutoff))
        .limit(batchSize);

      if (doomed.length === 0) break;

      await db.delete(analyticsEvents).where(
        inArray(
          analyticsEvents.id,
          doomed.map((row) => row.id)
        )
      );

      deleted += doomed.length;

      if (doomed.length < batchSize) break;
    }

    return { deleted, cutoff: cutoff.toISOString() };
  },

  /** How many events currently sit outside the retention window. */
  async countOlderThan(days = ANALYTICS_RETENTION_DAYS) {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [row] = await db
      .select({ total: count() })
      .from(analyticsEvents)
      .where(lt(analyticsEvents.createdAt, cutoff));

    return Number(row?.total ?? 0);
  },
};
