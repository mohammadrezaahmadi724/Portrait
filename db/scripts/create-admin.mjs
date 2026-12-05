/**
 * Local bootstrap only. Reads PORTRAIT_BOOTSTRAP_ADMIN_EMAIL and
 * PORTRAIT_BOOTSTRAP_ADMIN_PASSWORD from env — never commit values.
 */
import postgres from "postgres";
import { scryptSync, randomBytes } from "crypto";

const url = process.env.DATABASE_URL;
const email = process.env.PORTRAIT_BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.PORTRAIT_BOOTSTRAP_ADMIN_PASSWORD;

if (!url || !email || !password) {
  console.error("Set DATABASE_URL, PORTRAIT_BOOTSTRAP_ADMIN_EMAIL, PORTRAIT_BOOTSTRAP_ADMIN_PASSWORD");
  process.exit(1);
}

function hashPassword(plain) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(plain, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

const sql = postgres(url, { max: 1 });
const hash = hashPassword(password);
await sql`
  insert into users (email, password_hash, role, is_active)
  values (${email}, ${hash}, 'admin', true)
  on conflict do nothing
`;
await sql.end();
const masked = email.includes("@") ? `${email.split("@")[0].slice(0, 2)}***@${email.split("@")[1]}` : "[email]";
console.log("Bootstrap attempted for", masked);