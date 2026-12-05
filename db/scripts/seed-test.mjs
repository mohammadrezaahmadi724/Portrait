import postgres from "postgres";

const url = process.env.DATABASE_URL ?? "";
const allow = process.env.PORTRAIT_ALLOW_TEST_SEED === "1";
if (!allow || (!url.includes("_test") && !url.includes("_staging"))) {
  console.error("Refusing seed: need DATABASE_URL with _test or _staging and PORTRAIT_ALLOW_TEST_SEED=1");
  process.exit(1);
}

const sql = postgres(url, { max: 1 });

async function main() {
  await sql`
    INSERT INTO cms_project_categories (id, title, slug, published)
    VALUES (gen_random_uuid(), '[دادهٔ تست] دسته ۱', 'test-cat-1', false)
    ON CONFLICT DO NOTHING
  `;
  await sql`
    INSERT INTO cms_projects (id, title, slug, summary, published, status)
  VALUES (
    gen_random_uuid(),
    '[دادهٔ تست] پروژه ۱',
    'test-project-1',
    '[دادهٔ تست] خلاصه',
    false,
    'active'
  )
    ON CONFLICT DO NOTHING
  `;
  console.log(JSON.stringify({ ok: true, message: "seed rows with [دادهٔ تست] tag" }));
}

try {
  await main();
} catch (e) {
  console.error(e);
  process.exit(1);
} finally {
  await sql.end();
}