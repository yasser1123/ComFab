/**
 * E2E Tests — HTTP Security Headers
 *
 * Covers test plan IDs: S1–S6 (Section 5.1)
 * Verifies security headers are properly set by next.config.ts.
 */

import { test, expect } from "@playwright/test";

test.describe("Security Headers (S1–S6)", () => {
  test("S1: X-Content-Type-Options is set to nosniff", async ({ request }) => {
    const response = await request.get("/");
    const header = response.headers()["x-content-type-options"];
    expect(header).toBe("nosniff");
  });

  test("S2: X-Frame-Options is set to DENY", async ({ request }) => {
    const response = await request.get("/");
    const header = response.headers()["x-frame-options"];
    expect(header).toBe("DENY");
  });

  test("S3: X-XSS-Protection is set", async ({ request }) => {
    const response = await request.get("/");
    const header = response.headers()["x-xss-protection"];
    expect(header).toBe("1; mode=block");
  });

  test("S4: Referrer-Policy is set", async ({ request }) => {
    const response = await request.get("/");
    const header = response.headers()["referrer-policy"];
    expect(header).toBe("strict-origin-when-cross-origin");
  });

  test("S5: Permissions-Policy restricts camera/mic/geo", async ({ request }) => {
    const response = await request.get("/");
    const header = response.headers()["permissions-policy"];
    expect(header).toContain("camera=()");
    expect(header).toContain("microphone=()");
    expect(header).toContain("geolocation=()");
  });

  test("S6: X-Powered-By is NOT present", async ({ request }) => {
    const response = await request.get("/");
    const header = response.headers()["x-powered-by"];
    expect(header).toBeUndefined();
  });
});
