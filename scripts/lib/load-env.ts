import dotenv from "dotenv";

/**
 * Read the same files Next.js reads, in the same order, for scripts that run
 * outside it. A variable that is already set, as in CI, is never overwritten.
 */
export function loadEnv() {
  dotenv.config({ path: [".env.local", ".env"], quiet: true });
}
