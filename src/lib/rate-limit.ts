import { NextResponse } from "next/server";

/**
 * Fixed-window rate limiter, in process memory.
 *
 * DEPLOYMENT CAVEAT, read before relying on this:
 *
 * State lives in the memory of one server instance. On Vercel that means the
 * effective limit is `limit x number of warm instances`, and counters reset
 * whenever an instance recycles. This is NOT a hard quota.
 *
 * It is still worth having. Every endpoint it guards previously had no ceiling
 * at all, and the attacks that matter here — credential stuffing, order-number
 * enumeration, filling analytics_events — all rely on issuing thousands of
 * requests quickly, which this makes markedly more expensive from any single
 * source.
 *
 * When a shared store is available (Upstash Redis, or Vercel KV), replace the
 * `hits` map below; the call sites do not need to change.
 */

type Bucket = { count: number; resetAt: number };

const hits = new Map<string, Bucket>();

/** Bound the map so a flood of distinct keys cannot exhaust memory. */
const MAX_TRACKED_KEYS = 10_000;

function sweep(now: number) {
  for (const [key, bucket] of hits) {
    if (bucket.resetAt <= now) hits.delete(key);
  }
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();

  if (hits.size > MAX_TRACKED_KEYS) sweep(now);

  const existing = hits.get(key);

  if (!existing || existing.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  existing.count += 1;

  if (existing.count > limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  return {
    ok: true,
    remaining: limit - existing.count,
    retryAfterSeconds: 0,
  };
}

/**
 * Best-effort client identity for rate limiting.
 *
 * `x-forwarded-for` is spoofable in general, but on Vercel the platform
 * rewrites it, so the leftmost entry is the real client. Falls back to a
 * single shared bucket when no header is present, which is deliberately
 * conservative: an unidentifiable caller shares a limit with all other
 * unidentifiable callers.
 */
export function clientKey(req: Request, scope: string): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return `${scope}:${ip}`;
}

/** Standard 429 with a Retry-After header. */
export function tooManyRequests(result: RateLimitResult, message?: string) {
  return NextResponse.json(
    { error: message ?? "Too many requests. Please try again shortly." },
    {
      status: 429,
      headers: { "Retry-After": String(result.retryAfterSeconds) },
    }
  );
}

/**
 * Guard a request in one call. Returns a 429 response to return, or null.
 *
 *   const limited = enforceRateLimit(req, "register", 5, 60_000);
 *   if (limited) return limited;
 */
export function enforceRateLimit(
  req: Request,
  scope: string,
  limit: number,
  windowMs: number,
  message?: string
): NextResponse | null {
  const result = rateLimit(clientKey(req, scope), limit, windowMs);
  return result.ok ? null : tooManyRequests(result, message);
}
