/**
 * A guest who still has a cart cookie from before cookies were signed.
 *
 * The routes and the cookie are real, the carts are a list in memory. The same on
 * a real Postgres is in __tests__/integration/cart.test.ts.
 */

import { NextRequest, type NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE as removeLine, PATCH as changeLine } from "@/app/api/cart/items/[sizeId]/route";
import { GET, POST } from "@/app/api/cart/route";
import { cartService } from "@/lib/services/cart.service";

const { carts, service } = vi.hoisted(() => {
  /** Session id to cart id. */
  const carts = new Map<string, string>();
  const summary = async (cartId: string) => ({ items: [cartId], totalItems: 1 });
  const service = {
    findBySession: async (id: string) => carts.get(id) ?? null,
    getOrCreate: async (_: undefined, id: string) => {
      if (!carts.has(id)) carts.set(id, `cart-${carts.size + 1}`);
      return carts.get(id);
    },
    moveSession: async (from: string, to: string) => {
      const cart = carts.get(from);
      if (!cart) return false;
      carts.delete(from);
      carts.set(to, cart);
      return true;
    },
    getSummary: vi.fn(summary),
    addItem: async (cartId: string) => ({ cartId }),
    setItemQuantity: async (cartId: string) => ({ cartId }),
    removeItemBySize: async () => null,
  };
  return { carts, service };
});
vi.mock("@/lib/env", () => ({ env: { AUTH_SECRET: "unit-tests-only" } }));
vi.mock("@/lib/auth", () => ({ auth: async () => null }));
vi.mock("@/lib/services/cart.service", () => ({ cartService: service }));

const OLD = "sess_1700000000000_abcd1234";
const SIZE_ID = "00000000-0000-4000-8000-000000000001";

const request = (cookie: string, method = "GET", body?: object) =>
  new NextRequest("http://localhost/api/cart", {
    method,
    headers: { cookie: `cart-session=${cookie}` },
    body: body && JSON.stringify(body),
  });
const add = (cookie: string) =>
  POST(request(cookie, "POST", { sizeId: SIZE_ID, quantity: 1 }));

const newCookie = (response: NextResponse) => response.cookies.get("cart-session")?.value;
const cartIn = async (response: Response) => (await response.json()).items[0];

beforeEach(() => {
  carts.clear();
  carts.set(OLD, "old-cart");
});

describe("opening the cart with an old cookie", () => {
  it("answers with a signed cookie that opens the same cart", async () => {
    const response = await GET(request(OLD));
    expect(await cartIn(response)).toBe("old-cart");

    const again = await GET(request(newCookie(response)!));
    expect(await cartIn(again)).toBe("old-cart");
    expect(newCookie(again)).toBeUndefined();
  });

  it("leaves the old cookie opening nothing", async () => {
    await GET(request(OLD));

    const response = await GET(request(OLD));
    expect(await cartIn(response)).toBeUndefined();
    expect(newCookie(response)).toBeUndefined();
  });

  it("sends one new cookie when ten requests arrive together", async () => {
    const responses = await Promise.all(Array.from({ length: 10 }, () => GET(request(OLD))));

    const cookies = responses.flatMap((response) => newCookie(response) ?? []);
    expect(cookies).toHaveLength(1);
    expect(await cartIn(await GET(request(cookies[0])))).toBe("old-cart");
  });

  // The new cookie would never have arrived.
  it("moves nothing when the answer fails", async () => {
    vi.mocked(cartService.getSummary).mockRejectedValueOnce(new Error("connection lost"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect((await GET(request(OLD))).status).toBe(500);
    expect(await cartIn(await GET(request(OLD)))).toBe("old-cart");
  });
});

describe("changing the cart with an old cookie", () => {
  // Two quick taps: the second leaves before the answer to the first is back. If
  // the first moved the cart, the second would start another one.
  it("adds to the same cart, however many taps", async () => {
    const taps = [await add(OLD), await add(OLD)];

    for (const response of taps) {
      expect(await cartIn(response)).toBe("old-cart");
      expect(newCookie(response)).toBeUndefined();
    }
  });

  it("finds the lines, and the cart is still there afterwards", async () => {
    const params = { params: Promise.resolve({ sizeId: SIZE_ID }) };
    expect((await changeLine(request(OLD, "PATCH", { quantity: 2 }), params)).status).toBe(200);
    const removed = await removeLine(request(OLD, "DELETE"), params);
    expect(await cartIn(removed)).toBe("old-cart");
    expect(await cartIn(await GET(request(OLD)))).toBe("old-cart");
  });
});

describe("an old cookie without a cart is like no cookie", () => {
  beforeEach(() => carts.clear());

  it("opens an empty cart, and gets no new cookie for it", async () => {
    const response = await GET(request(OLD));
    expect(await cartIn(response)).toBeUndefined();
    expect(newCookie(response)).toBeUndefined();
  });

  it("gets a new cart with a signed cookie on the first add", async () => {
    const response = await add(OLD);
    const cookie = newCookie(response)!;

    expect(cookie).toMatch(/^[0-9a-f-]{36}\..+/);
    expect([...carts.keys()]).toEqual([cookie.split(".")[0]]);
    expect(await cartIn(await GET(request(cookie)))).toBe(await cartIn(response));
  });
});
