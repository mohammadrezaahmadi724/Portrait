/**
 * Next.js instrumentation hook (server startup).
 * @see https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./lib/site-settings/sync-contact");
    const { warmSiteContactOnBoot } = await import("./lib/site-settings/warm-contact");
    await warmSiteContactOnBoot();
  }
}