import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { env } from "@/lib/env";

// `env` is validated at import time, so a bad DATABASE_URL fails here with a
// named error instead of surfacing as an opaque driver error on first query.
const sql = neon(env.DATABASE_URL);

export const db = drizzle(sql, { schema });
