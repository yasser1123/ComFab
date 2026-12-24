/**
 * E2E Tests — HTTP Security Headers
 *
 * Covers test plan IDs: S1-S8 (Section 5.1)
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

  test("S3: X-XSS-Protection is NOT sent", async ({ request }) => {
    // Deprecated and ignored by every current browser; in some older versions
    // its filter was itself exploitable. Its absence is the correct state.
    const response = await request.get("/");
    expect(response.headers()["x-xss-protection"]).toBeUndefined();
  });

  test("S7: Strict-Transport-Security is set", async ({ request }) => {
    const response = await request.get("/");
    const header = response.headers()["strict-transport-security"];
    expect(header).toContain("max-age=");
    expect(header).toContain("includeSubDomains");
  });

  test("S8: a Content-Security-Policy is present", async ({ request }) => {
    const response = await request.get("/");
    const headers = response.headers();
    // Report-only for now; this assertion accepts either so that promoting the
    // policy to enforcing does not require editing the test.
    const csp =
      headers["content-security-policy"] ??
      headers["content-security-policy-report-only"];

    expect(csp).toBeDefined();
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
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
