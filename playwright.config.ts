import { defineConfig, devices } from "@playwright/test";
import { loadEnv } from "./scripts/lib/load-env";

loadEnv();

/**
 * End-to-end tests against the production build, on a local database.
 *
 *   npm run db:local                  in one terminal
 *   npm run build && npm run test:e2e in another
 *
 * The production build and not `next dev`, because that is what customers get:
 * the security headers differ, and so do the errors.
 */
const port = Number(process.env.PORT ?? 3000);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  // One page at a time. The tests share a database, and one browser page is all
  // a small machine has room for next to the server.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [["list"], ["html", { open: "never" }]]
    : [["list"]],
  timeout: 45_000,
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    navigationTimeout: 20_000,
    actionTimeout: 10_000,
    // An English browser on purpose. The shop is in Arabic for everyone.
    locale: "en-US",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run start -- --port ${port}`,
    url: `${baseURL}/robots.txt`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
