import { createServer } from "node:net";
import EmbeddedPostgres from "embedded-postgres";

/**
 * A real Postgres for this machine, started from npm packages.
 *
 * Nothing is installed on the system: the binaries come with `embedded-postgres`
 * in node_modules and the data stays in the folder given here. It is an ordinary
 * server, so it accepts many connections at once. That matters: an in-process
 * database such as PGlite has one connection and cannot show a race.
 */

const USER = "comfab";
const PASSWORD = "comfab";

/** Hosts a test or a seed may write to without being asked twice. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function isLocalDatabase(url: string): boolean {
  return LOCAL_HOSTS.has(new URL(url).hostname);
}

async function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      probe.close(() =>
        typeof address === "object" && address
          ? resolve(address.port)
          : reject(new Error("No free port"))
      );
    });
  });
}

export async function startLocalPostgres(options: {
  dataDir: string;
  port?: number;
  /** Keep the data for next time, or remove it when the server stops. */
  persistent: boolean;
}) {
  const port = options.port ?? (await freePort());

  const server = new EmbeddedPostgres({
    databaseDir: options.dataDir,
    user: USER,
    password: PASSWORD,
    port,
    persistent: options.persistent,
    // Windows would otherwise pick its own code page, which cannot store Arabic.
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    // Data that is thrown away does not have to survive a power cut.
    postgresFlags: options.persistent
      ? []
      : ["-c", "fsync=off", "-c", "synchronous_commit=off", "-c", "full_page_writes=off"],
    onLog: () => {},
  });

  return {
    server,
    url: (database: string) =>
      `postgresql://${USER}:${PASSWORD}@127.0.0.1:${port}/${database}`,
  };
}
