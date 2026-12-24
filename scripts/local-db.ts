/**
 * The shop's database on your own machine, with nothing to install:
 *
 *   npm run db:local
 *
 * Starts Postgres, brings it up to date with the migrations, fills it with the
 * demo catalogue and test accounts, and keeps running until you press Ctrl+C.
 * The data stays in .local-db/, so it is still there next time. Delete that
 * folder to start over.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { startLocalPostgres } from "./lib/local-postgres";

const PORT = 54329;
const DATABASE = "comfab";

async function main() {
  const dataDir = path.resolve(".local-db");
  const isNew = !existsSync(path.join(dataDir, "PG_VERSION"));

  const { server, url } = await startLocalPostgres({
    dataDir,
    port: PORT,
    persistent: true,
  });

  if (isNew) await server.initialise();
  await server.start();
  if (isNew) await server.createDatabase(DATABASE);

  const databaseUrl = url(DATABASE);
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  await client.end();

  spawnSync(
    process.execPath,
    ["--import", "tsx", "scripts/seed/index.ts", "--with-test-accounts"],
    { stdio: "inherit", env: { ...process.env, DATABASE_URL: databaseUrl } }
  );

  console.log(`\nReady. Put this in .env.local, then run "npm run dev":\n`);
  console.log(`DATABASE_URL=${databaseUrl}\n`);
  console.log("Press Ctrl+C to stop.");

  const stop = async () => {
    await server.stop();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
