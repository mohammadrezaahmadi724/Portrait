export function getSiteUrl(): string {
  const u = process.env.SITE_URL?.trim();
  return u && u.length > 0 ? u.replace(/\/$/, "") : "http://localhost:3000";
}