/**
 * Test DATABASE_URL without printing secrets.
 * Usage: node --env-file=.env scripts/db/ping.mjs
 */
import postgres from "postgres";
import { databaseNameFromUrl } from "../../lib/db/test-database-guard.ts";

const url = process.env.DATABASE_URL?.trim() ?? "";
if (!url) {
  console.error("FAIL: DATABASE_URL is empty in env");
  process.exit(1);
}

const dbName = databaseNameFromUrl(url);
const sql = postgres(url, { max: 1, connect_timeout: 5 });

try {
  const rows = await sql`select current_database() as db, current_user as usr`;
  console.log(
    JSON.stringify({
      ok: true,
      database: rows[0]?.db ?? dbName,
      user: rows[0]?.usr,
    }),
  );
} catch (e) {
  const err = e instanceof Error ? e : new Error(String(e));
  const code = "code" in e && typeof e.code === "string" ? e.code : undefined;
  console.error(
    JSON.stringify({
      ok: false,
      code: code ?? err.name,
      message: err.message.split("\n")[0],
      hint:
        code === "28P01"
          ? "رمز یا کاربر در DATABASE_URL با Postgres یکی نیست؛ USER:PASSWORD را از docs عیناً کپی نکنید."
          : code === "3D000"
            ? "دیتابیس وجود ندارد — در pgAdmin: CREATE DATABASE ..."
            : undefined,
    }),
  );
  process.exit(1);
} finally {
  await sql.end({ timeout: 2 });
}