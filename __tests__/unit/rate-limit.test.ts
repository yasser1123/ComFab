/** The limit on how often one client may try. */

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { enforceRateLimit, rateLimit } from "@/lib/rate-limit";

const MINUTE = 60_000;

beforeEach(() => {
  vi.useFakeTimers({ now: 0 });
});
afterEach(() => {
  vi.useRealTimers();
});

/** Try this many times, and say for each whether it was let through. */
const tries = (key: string, times: number, limit = 3) =>
  Array.from({ length: times }, () => rateLimit(key, limit, MINUTE).ok);

it("lets through as many as the limit, and no more", () => {
  expect(tries("limit", 5)).toEqual([true, true, true, false, false]);
});

it("counts down what is left", () => {
  const left = Array.from({ length: 4 }, () => rateLimit("left", 3, MINUTE).remaining);
  expect(left).toEqual([2, 1, 0, 0]);
});

it("starts again when the window is over, and not a moment before", () => {
  tries("window", 3);

  vi.advanceTimersByTime(MINUTE - 1);
  expect(rateLimit("window", 3, MINUTE)).toMatchObject({ ok: false, retryAfterSeconds: 1 });

  vi.advanceTimersByTime(1);
  expect(tries("window", 4)).toEqual([true, true, true, false]);
});

it("is not made longer by trying while it is closed", () => {
  tries("patience", 3);
  vi.advanceTimersByTime(MINUTE / 2);
  tries("patience", 10);
  vi.advanceTimersByTime(MINUTE / 2);
  expect(tries("patience", 1)).toEqual([true]);
});

it("counts every key by itself", () => {
  tries("one", 4);
  expect(tries("other", 1)).toEqual([true]);
});

it("answers 429 per client and per purpose, and says when to come back", () => {
  const from = (address: string, purpose = "register") =>
    enforceRateLimit(
      new Request("http://localhost", { headers: { "x-forwarded-for": address } }),
      purpose,
      1,
      MINUTE
    );
  expect(from("192.0.2.1")).toBeNull();
  vi.advanceTimersByTime(MINUTE / 2);

  const refused = from("192.0.2.1, 198.51.100.7")!;
  expect(refused.status).toBe(429);
  expect(refused.headers.get("Retry-After")).toBe("30");

  expect(from("192.0.2.2")).toBeNull();
  expect(from("192.0.2.1", "newsletter")).toBeNull();
});
