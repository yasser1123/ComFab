/** What a session is still allowed to do after the account behind it changed. */

import type { NextAuthConfig } from "next-auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import EditProductPage from "@/app/admin/products/[id]/edit/page";
import EditStoryPage from "@/app/admin/success-stories/[id]/edit/page";
import StoriesPage from "@/app/admin/success-stories/page";

const { config, auth, account, list, getStory, getProduct } = vi.hoisted(() => ({
  config: { current: undefined as unknown },
  auth: vi.fn(),
  /** The row in `users`. Undefined when the account was deleted. */
  account: vi.fn(),
  list: vi.fn(),
  getStory: vi.fn(),
  getProduct: vi.fn(),
}));

vi.mock("next-auth", () => ({
  default: (given: unknown) => {
    config.current = given;
    return { auth };
  },
}));
vi.mock("@auth/drizzle-adapter", () => ({ DrizzleAdapter: () => ({}) }));
vi.mock("@/lib/env", () => ({ googleKeys: null }));
vi.mock("@/lib/db", () => ({
  db: {
    // Answers with the columns that were asked for, like the real one.
    select: (columns: object) => ({
      from: () => ({
        where: () => ({
          limit: async () => {
            const row = account();
            return row
              ? [Object.fromEntries(Object.keys(columns).map((key) => [key, row[key]]))]
              : [];
          },
        }),
      }),
    }),
  },
}));
vi.mock("@/lib/services/stories.service", () => ({
  successStoriesService: { list, getById: getStory },
}));
vi.mock("@/lib/services/product.service", () => ({
  productService: { getById: getProduct },
}));
await import("@/lib/auth");

const now = () => Math.floor(Date.now() / 1000);
const SIX_MINUTES = 6 * 60;

/** The token after a request, for a session that was last checked this long ago. */
async function refresh(role: string, secondsAgo = SIX_MINUTES, extra: object = {}) {
  const { jwt } = (config.current as NextAuthConfig).callbacks!;
  return jwt!({
    token: { id: "1", role, activeCheckedAt: now() - secondsAgo, ...extra },
  } as unknown as Parameters<NonNullable<typeof jwt>>[0]);
}

beforeEach(() => {
  for (const mock of [auth, account, list, getStory, getProduct]) mock.mockReset();
});

describe("the check every five minutes", () => {
  it("takes the admin role away", async () => {
    account.mockReturnValue({ role: "customer", isActive: true });
    expect(await refresh("admin")).toMatchObject({ role: "customer" });
  });

  it("gives it to someone who was made an admin", async () => {
    account.mockReturnValue({ role: "admin", isActive: true });
    expect(await refresh("customer")).toMatchObject({ role: "admin" });
  });

  it("forgets the approval of someone who is no longer a doctor", async () => {
    account.mockReturnValue({ role: "customer", isActive: true });
    const token = await refresh("doctor", SIX_MINUTES, { doctorStatus: "approved" });
    expect(token).not.toHaveProperty("doctorStatus");
  });

  it("signs a deleted account out", async () => {
    account.mockReturnValue(undefined);
    expect(await refresh("admin")).toBeNull();
  });

  it("marks a blocked account, and clears the mark when it is let back in", async () => {
    account.mockReturnValue({ role: "customer", isActive: false });
    expect(await refresh("customer")).toMatchObject({ error: "BlockedAccount" });

    account.mockReturnValue({ role: "customer", isActive: true });
    const token = await refresh("customer", SIX_MINUTES, { error: "BlockedAccount" });
    expect(token).not.toHaveProperty("error");
  });

  it("does not run again before five minutes are over", async () => {
    expect(await refresh("admin", 4 * 60)).toMatchObject({ role: "admin" });
    expect(account).not.toHaveBeenCalled();
  });

  it("signs nobody out because the database did not answer", async () => {
    account.mockImplementation(() => {
      throw new Error("connection lost");
    });
    expect(await refresh("customer")).toMatchObject({ id: "1", role: "customer" });
  });
});

// src/proxy.ts goes by the role in the cookie, which can be older than the check.
describe("a page that loads the shop's own data", () => {
  const params = Promise.resolve({ id: "00000000-0000-4000-8000-000000000001" });

  it.each([
    ["the stories", () => StoriesPage(), list],
    ["a story", () => EditStoryPage({ params }), getStory],
    ["a product", () => EditProductPage({ params }), getProduct],
  ])("does not load %s for someone who is no longer an admin", async (_, open, load) => {
    auth.mockResolvedValue({ user: { id: "1", role: "customer" } });
    await expect(open()).rejects.toMatchObject({
      digest: expect.stringContaining("NEXT_REDIRECT"),
    });
    expect(load).not.toHaveBeenCalled();
  });
});
