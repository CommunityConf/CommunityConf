import EmbeddedPostgres from "embedded-postgres";
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import postgres from "postgres";
const secret = () => randomBytes(32).toString("hex");
mkdirSync(".local", { recursive: true, mode: 0o700 });
if (!existsSync(".env.local")) {
  writeFileSync(
    ".env.local",
    `DATABASE_URL=postgres://postgres:${secret()}@127.0.0.1:55432/postgres
SESSION_SECRET=${secret()}
ADMIN_EMAIL=admin@localhost.test
ADMIN_KEY=${secret()}
SITE_URL=http://localhost:3000
LOCAL_DEMO=true
`,
    { mode: 0o600, flag: "wx" },
  );
}
process.loadEnvFile(".env.local");
const url = new URL(process.env.DATABASE_URL);
if (
  url.hostname !== "127.0.0.1" ||
  url.port !== "55432" ||
  process.env.LOCAL_DEMO !== "true"
)
  throw Error("Requires local demo configuration");
const pg = new EmbeddedPostgres({
  databaseDir: process.cwd() + "/.local/db",
  user: "postgres",
  password: url.password,
  port: 55432,
  persistent: true,
  authMethod: "scram-sha-256",
});
if (!existsSync(".local/db/PG_VERSION")) await pg.initialise();
await pg.start();
const sql = postgres(url.href);
await sql.unsafe(readFileSync("migrations/001.sql", "utf8"));
await sql.end();
console.log("Local test database ready. Keep running.");
for (const sig of ["SIGINT", "SIGTERM"])
  process.on(sig, async () => {
    await pg.stop();
    process.exit();
  });
