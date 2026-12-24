import { randomInt, randomUUID } from "node:crypto";
import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { TEST_ACCOUNTS, TEST_PASSWORD } from "../scripts/seed/test-accounts";

export { expect };

export interface Account {
  email: string;
  password: string;
}

/** Sign in the way the login form does, and keep the session in this context. */
export async function signIn(request: APIRequestContext, account: Account) {
  const { csrfToken } = await (await request.get("/api/auth/csrf")).json();
  await request.post("/api/auth/callback/credentials", {
    form: { ...account, csrfToken, redirect: "false", json: "true" },
  });

  const session = await (await request.get("/api/auth/session")).json();
  expect(session?.user?.email, "signed in").toBe(account.email);
}

/**
 * What the shopper sees of the page itself, without the bars around it.
 *
 * While React streams a page, a second copy of its text sits in a hidden element
 * at the end of the document for a moment. Looking by role skips it.
 */
export const content = (page: Page) => page.getByRole("main");

/** An address of its own, so one test never uses up another one's rate limit. */
export const someAddress = () =>
  Array.from({ length: 4 }, () => randomInt(1, 255)).join(".");

/** The script behind the admin's upload button. */
export const UPLOAD_WIDGET = "https://upload-widget.cloudinary.com/global/all.js";

interface Fixtures {
  /** A new customer, already signed in. */
  shopper: Account;
  /** The shop's admin, already signed in. */
  admin: Account;
  /**
   * Answers for every address outside the shop, so no test reaches the internet.
   * The security policy is still asked about each one first.
   */
  noInternet: void;
  /** Fails the test if the page broke, or broke the security policy. */
  pageHealth: void;
}

export const test = base.extend<Fixtures>({
  extraHTTPHeaders: async ({}, provide) => {
    await provide({ "x-forwarded-for": someAddress() });
  },

  shopper: async ({ context }, provide) => {
    const account = {
      email: `e2e-${randomUUID()}@example.com`,
      password: "e2e-password",
    };
    const response = await context.request.post("/api/auth/register", {
      data: {
        ...account,
        confirmPassword: account.password,
        firstName: "عميل",
        lastName: "تجريبي",
      },
    });
    expect(response.status()).toBe(201);
    await signIn(context.request, account);
    await provide(account);
  },

  admin: async ({ context }, provide) => {
    const account = { email: TEST_ACCOUNTS.admin.email, password: TEST_PASSWORD };
    await signIn(context.request, account);
    await provide(account);
  },

  noInternet: [
    async ({ context }, provide) => {
      await context.route(/^https:/, (route) =>
        route.request().url() === UPLOAD_WIDGET
          ? route.fulfill({
              contentType: "text/javascript",
              body: "window.cloudinary = { createUploadWidget: () => ({ open() {}, destroy() {} }) };",
            })
          : route.fulfill({ contentType: "text/html", body: "" })
      );
      await provide();
    },
    { auto: true },
  ],

  pageHealth: [
    async ({ page }, provide) => {
      const problems: string[] = [];

      page.on("pageerror", (error) => problems.push(`error: ${error.message}`));
      await page.exposeFunction("reportPolicyViolation", (violation: string) =>
        problems.push(`security policy: ${violation}`)
      );
      await page.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (event) => {
          const { effectiveDirective, blockedURI, sourceFile } = event;
          (
            window as unknown as Record<string, (text: string) => void>
          ).reportPolicyViolation(
            `${effectiveDirective} blocked ${blockedURI} on ${location.pathname} (${sourceFile})`
          );
        });
      });

      await provide();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
