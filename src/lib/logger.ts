/**
 * Structured server-side logging.
 *
 * The codebase logged with bare `console.error("GET /api/cart error:", error)`
 * in ~100 places. That is fine to read locally and close to useless in
 * production: no level to filter on, no request or user context, no stable
 * field names, and an `Error` serialised by whatever the platform decides to
 * do with it. Searching Vercel logs for "every failure in checkout" meant
 * grepping free text.
 *
 * This emits one JSON object per line in production, which Vercel and any log
 * drain can parse and index, and stays human-readable in development.
 *
 * It is deliberately not a reporting service. Wiring Sentry or similar is a
 * separate decision that needs a DSN and a sampling policy; when that happens,
 * `emit()` below is the single place it hooks into.
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

/** Structured fields attached to a log line. */
export type LogContext = Record<string, unknown>;

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const isProduction = process.env.NODE_ENV === "production";
const minLevel: LogLevel = isProduction ? "info" : "debug";

/**
 * Errors do not survive JSON.stringify — `{}` is the usual result. Pull out
 * the fields worth keeping, and keep the stack in development only, where it
 * is read by a human rather than billed by the line.
 */
function serialiseError(value: unknown): LogContext {
  if (value instanceof Error) {
    return {
      errorName: value.name,
      errorMessage: value.message,
      ...(isProduction ? {} : { stack: value.stack }),
    };
  }

  // A plain object is treated as context rather than an error. Call sites
  // migrated from `console.error(msg, { some, fields })` keep working and
  // produce indexed fields instead of "[object Object]".
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    return value as LogContext;
  }

  return { error: String(value) };
}

function emit(level: LogLevel, message: string, context?: LogContext) {
  if (LEVEL_ORDER[level] < LEVEL_ORDER[minLevel]) return;

  const payload = {
    level,
    message,
    time: new Date().toISOString(),
    ...context,
  };

  // console is the transport, not the interface. Everything above this line is
  // structure; everything below is how the platform happens to collect it.
  const line = isProduction ? JSON.stringify(payload) : payload;

  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  debug: (message: string, context?: LogContext) =>
    emit("debug", message, context),

  info: (message: string, context?: LogContext) =>
    emit("info", message, context),

  warn: (message: string, context?: LogContext) =>
    emit("warn", message, context),

  /**
   * Log an error.
   *
   * The second argument may be the caught value or a plain context object.
   * An Error is unpacked into `errorName` / `errorMessage` rather than
   * stringified to "[object Object]"; a plain object is merged as fields.
   */
  error: (message: string, error?: unknown, context?: LogContext) =>
    emit("error", message, {
      ...(error === undefined ? {} : serialiseError(error)),
      ...context,
    }),
};
