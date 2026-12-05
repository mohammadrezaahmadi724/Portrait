/** نام دیتابیس از DATABASE_URL؛ فقط pathname (بدون query/fragment). */
export function databaseNameFromUrl(databaseUrl: string): string | null {
  try {
    const normalized = databaseUrl.replace(/^postgres:\/\//i, "postgresql://");
    const u = new URL(normalized);
    const name = u.pathname.replace(/^\//, "").split("/")[0]?.trim();
    return name || null;
  } catch {
    return null;
  }
}

export function isTestDatabaseUrl(databaseUrl: string): boolean {
  const name = databaseNameFromUrl(databaseUrl);
  if (!name) return false;
  return name.endsWith("_test") || name.endsWith("_staging");
}