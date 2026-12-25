import { defineConfig } from "drizzle-kit";
import { loadEnv } from "./scripts/lib/load-env";

loadEnv();

export default defineConfig({
  out: "./drizzle",
  schema: "./src/lib/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
