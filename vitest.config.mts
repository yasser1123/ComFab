import { defineConfig } from "vitest/config";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    globals: true,
    environment: "node", // Use node env — our tests don't need DOM
    // Tests that need Postgres have their own config: vitest.integration.config.mts
    include: ["__tests__/unit/**/*.test.ts", "__tests__/unit/**/*.test.tsx"],
    exclude: ["node_modules", ".next", "e2e"],
    setupFiles: ["__tests__/setup.ts"],
    pool: "threads",
    // For the tests that ask for jsdom: it loads an ES module with require(), which
    // Node allows by itself only from 20.19 on.
    execArgv: ["--experimental-require-module"],
    coverage: {
      provider: "v8",
      include: ["src/lib/**/*.ts"],
      exclude: ["src/lib/db/**", "src/lib/auth/**"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
