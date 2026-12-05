const url = process.env.DATABASE_URL ?? "";
const allow = process.env.PORTRAIT_ALLOW_TEST_SEED === "1";
if (!allow || (!url.includes("_test") && !url.includes("_staging"))) {
  console.error("Refusing seed: need DATABASE_URL with _test or _staging and PORTRAIT_ALLOW_TEST_SEED=1");
  process.exit(1);
}
console.error("seed-test: no-op placeholder — run migrations on test DB first (migration 0011).");
process.exit(0);