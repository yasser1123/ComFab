import { z } from "zod";

/**
 * Validated server environment.
 *
 * Previously every consumer reached into `process.env` directly and asserted
 * non-null, e.g. `process.env.DATABASE_URL!` at module load in
 * src/lib/db/index.ts. A missing or malformed value produced an opaque
 * failure on the first request that happened to touch the database, rather
 * than a clear failure at boot.
 *
 * Import this instead of reading `process.env` in server code.
 */
const serverEnvSchema = z.object({
  // Required — the app cannot serve a single page without these.
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine((v) => v.startsWith("postgres://") || v.startsWith("postgresql://"), {
      message: "DATABASE_URL must be a postgres connection string",
    }),
  AUTH_SECRET: z.string().min(1, "AUTH_SECRET is required"),

  // Connections per server instance. Keep it low on serverless, where many
  // instances share one database.
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),

  // Optional — features degrade rather than fail when these are absent.
  // Each consumer is responsible for checking before use.
  NEXTAUTH_URL: z.url().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_URL: z.string().optional(),
  PAYMOB_API_KEY: z.string().optional(),
  PAYMOB_INTEGRATION_ID: z.string().optional(),
  PAYMOB_IFRAME_ID: z.string().optional(),
  PAYMOB_HMAC_SECRET: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.url().optional(),
  // Shared secret for scheduled jobs. Without it, /api/cron/* refuses to run.
  CRON_SECRET: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

function loadEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = Object.entries(parsed.error.flatten().fieldErrors)
      .map(([key, messages]) => `  ${key}: ${(messages ?? []).join(", ")}`)
      .join("\n");

    // Fail loudly and at boot. The message names the variables rather than
    // echoing their values, so this is safe to surface in build logs.
    throw new Error(
      `Invalid server environment.\n${issues}\n\nSee .env.example for the full list.`
    );
  }

  return parsed.data;
}

export const env = loadEnv();

/** Null when sign-in with Google is not set up, which takes both of its keys. */
export const googleKeys =
  env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
    ? { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET }
    : null;
