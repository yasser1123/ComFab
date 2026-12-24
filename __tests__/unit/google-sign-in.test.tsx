// @vitest-environment jsdom
/** Sign-in with Google is there when both of its keys are, and only then. */

import type { NextAuthConfig } from "next-auth";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { show } from "./render";

const { config } = vi.hoisted(() => ({ config: { current: undefined as unknown } }));
vi.mock("next-auth", () => ({
  default: (given: unknown) => {
    config.current = given;
    return {};
  },
}));
vi.mock("@auth/drizzle-adapter", () => ({ DrizzleAdapter: () => ({}) }));
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("next-auth/react", () => ({ signIn: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  // The keys are read once, when the server starts.
  vi.resetModules();
  vi.stubEnv("DATABASE_URL", "postgresql://nobody@127.0.0.1/none");
  vi.stubEnv("AUTH_SECRET", "unit-tests-only");
});
afterEach(() => vi.unstubAllEnvs());

it.each([
  ["both keys", "id", "secret", true],
  // As in .env.example.
  ["both keys empty", "", "", false],
  ["no secret", "id", "", false],
  ["no id", "", "secret", false],
])("%s", async (_, clientId, clientSecret, offered) => {
  vi.stubEnv("GOOGLE_CLIENT_ID", clientId);
  vi.stubEnv("GOOGLE_CLIENT_SECRET", clientSecret);

  await import("@/lib/auth");
  const { providers } = config.current as NextAuthConfig;
  const ids = providers.map((provider) => (provider as { id: string }).id);
  expect(ids).toEqual(offered ? ["credentials", "google"] : ["credentials"]);

  const { default: LoginPage } = await import("@/app/(storefront)/auth/login/page");
  await show(<LoginPage />);
  expect(document.querySelector("#login-submit")).toBeTruthy();
  expect(document.querySelector("#login-google") !== null).toBe(offered);

  const { default: RegisterPage } = await import("@/app/(storefront)/auth/register/page");
  await show(<RegisterPage />);
  expect(document.querySelector("#register-submit")).toBeTruthy();
  expect(document.querySelector("#register-google") !== null).toBe(offered);
});
