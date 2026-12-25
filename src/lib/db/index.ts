import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

/**
 * Postgres over an ordinary connection pool.
 *
 * This replaced `drizzle-orm/neon-http`, which sends every statement as its own
 * HTTP request and therefore has no transactions. An order is seven writes that
 * must all happen or none, so the driver has to hold one connection for all of
 * them. `pg` does, and it speaks to Neon and to any other Postgres alike, which
 * is what lets the tests run without the hosted database.
 *
 * On serverless, use the provider's pooled connection string (for Neon, the host
 * with `-pooler` in it): every warm instance opens up to `max` connections.
 */
function createPool() {
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: env.DATABASE_POOL_MAX,
    // Shorter than the idle limit of common poolers, so we close first and
    // never hand out a connection the other side has already dropped.
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });

  // An idle connection can be dropped at any time, for example when Neon scales
  // to zero. Without a listener, that error event would end the process.
  pool.on("error", (error) => {
    logger.error("[db] an idle connection was lost", error);
  });

  return pool;
}

// `next dev` re-evaluates this module on every edit. Without the global, each
// edit would leave another pool of open connections behind.
const globalForDb = globalThis as typeof globalThis & { comfabPool?: Pool };

export const pool = globalForDb.comfabPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.comfabPool = pool;

export const db = drizzle(pool, { schema });

/** The handle a `db.transaction()` callback receives. */
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Either the pool or an open transaction.
 *
 * Service functions that can take part in a larger transaction accept one of
 * these. Inside a transaction, always pass the transaction: a query on `db`
 * would take a second connection from the pool, outside the transaction, and
 * enough of those at once leave every request waiting for a connection that
 * another waiting request holds.
 */
export type Executor = typeof db | Transaction;
