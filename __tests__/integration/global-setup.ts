import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import {
  isLocalDatabase,
  startLocalPostgres,
} from "../../scripts/lib/local-postgres";

/**
 * Give this run a database of its own, built by the committed migrations.
 *
 * Uses the server in TEST_DATABASE_URL when there is one (CI), and starts a
 * throwaway Postgres otherwise. Either way the database is new, has never held
 * anything, and is gone afterwards.
 */
export default async function setup() {
  let serverUrl = process.env.TEST_DATABASE_URL;
  let stopServer = async () => {};

  if (serverUrl && !isLocalDatabase(serverUrl)) {
    throw new Error(
      "TEST_DATABASE_URL is not on this machine. These tests create, change and delete data, so they only run against a local Postgres."
    );
  }

  if (!serverUrl) {
    const dataDir = path.join(mkdtempSync(path.join(tmpdir(), "comfab-")), "pg");
    const { server, url } = await startLocalPostgres({
      dataDir,
      persistent: false,
    });
    if (!existsSync(dataDir)) await server.initialise();
    await server.start();
    serverUrl = url("postgres");
    stopServer = () => server.stop();
  }

  const name = `comfab_test_${process.pid}`;
  const admin = new Client({ connectionString: serverUrl });
  await admin.connect();
  await admin.query(`drop database if exists ${name} with (force)`);
  await admin.query(`create database ${name}`);

  const url = new URL(serverUrl);
  url.pathname = `/${name}`;

  const client = new Client({ connectionString: url.href });
  await client.connect();
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  await client.end();

  // Read by src/lib/env.ts in the workers, which start after this returns.
  process.env.DATABASE_URL = url.href;
  process.env.DATABASE_POOL_MAX = "25";
  process.env.AUTH_SECRET = "integration-tests-only";

  return async () => {
    await admin.query(`drop database if exists ${name} with (force)`);
    await admin.end();
    await stopServer();
  };
}
