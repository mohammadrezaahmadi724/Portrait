import { defineConfig } from "drizzle-kit";

/** drizzle-kit generate does not connect when only generating SQL; placeholder URL is enough. */
const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://portrait_generate:portrait_generate@127.0.0.1:5432/portrait_generate";

export default defineConfig({
  schema: "./db/schema/index.ts",
  out: "./db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});