import fs from "node:fs";
import path from "node:path";
import { randomBytes, scryptSync } from "node:crypto";
import postgres from "postgres";
import { isTestDatabaseUrl } from "../../lib/db/test-database-guard.ts";

const url = process.env.DATABASE_URL ?? "";
if (process.env.PORTRAIT_ALLOW_TEST_SEED !== "1" || !isTestDatabaseUrl(url)) {
  console.error("Refusing: test DB + PORTRAIT_ALLOW_TEST_SEED=1 required");
  process.exit(1);
}

const ACCOUNTS = [
  { email: "admin@portraitads.test", role: "admin" },
  { email: "staff-support@portraitads.test", role: "staff" },
  { email: "customer@portraitads.test", role: "customer" },
  { email: "customer-sub@portraitads.test", role: "customer", label: "[دادهٔ تست] اشتراک" },
];

function hashPassword(plain) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt:${salt}:${scryptSync(plain, salt, 64).toString("hex")}`;
}

function randPass() {
  return randomBytes(24).toString("base64url").slice(0, 24);
}

const sql = postgres(url, { max: 1 });
const credLines = ["# test credentials — do not commit", `# generated ${new Date().toISOString()}`, ""];

try {
  for (const a of ACCOUNTS) {
    const pass = randPass();
    const hash = hashPassword(pass);
    await sql`
      insert into users (email, password_hash, role, is_active)
      values (${a.email}, ${hash}, ${a.role}, true)
      on conflict (email) do update set password_hash = excluded.password_hash, role = excluded.role, is_active = true
    `;
    credLines.push(`${a.email} (${a.role}): ${pass}`);
  }
  const dir = path.join(process.cwd(), ".local");
  fs.mkdirSync(dir, { recursive: true });
  const credPath = path.join(dir, "test-credentials.md");
  fs.writeFileSync(credPath, credLines.join("\n") + "\n", "utf8");
  console.log(JSON.stringify({ ok: true, file: credPath, accounts: ACCOUNTS.length }));
} finally {
  await sql.end();
}