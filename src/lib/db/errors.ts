/**
 * Recognising Postgres errors.
 *
 * Drizzle wraps whatever the driver throws in a `DrizzleQueryError` whose own
 * message is "Failed query: insert into ...", and keeps the original in `cause`.
 * Code that looked for "unique" in `error.message`, or for `error.code` on the
 * outer error, never matched, so a duplicate slug or a double submit came back
 * as a 500. Look through the chain, and compare the SQLSTATE rather than text.
 */

/** The SQLSTATE of the Postgres error behind `error`, if there is one. */
export function pgErrorCode(error: unknown): string | undefined {
  let current = error;

  // Bounded, so a cause that points back at itself cannot loop forever.
  for (let depth = 0; depth < 5; depth++) {
    if (typeof current !== "object" || current === null) return undefined;

    const { code, cause } = current as { code?: unknown; cause?: unknown };
    if (typeof code === "string" && /^[0-9A-Z]{5}$/.test(code)) return code;

    current = cause;
  }

  return undefined;
}

/** A row with this unique value already exists. */
export function isUniqueViolation(error: unknown): boolean {
  return pgErrorCode(error) === "23505";
}

/** Gave up waiting for a row another transaction holds. Safe to try again. */
export function isLockTimeout(error: unknown): boolean {
  return pgErrorCode(error) === "55P03";
}
