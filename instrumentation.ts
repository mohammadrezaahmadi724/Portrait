/**
 * Next.js instrumentation hook (server startup).
 * @see https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./lib/site-settings/sync-contact");
    await import("./lib/site-font/sync-font");
    const { warmSiteContactOnBoot } = await import("./lib/site-settings/warm-contact");
    await warmSiteContactOnBoot();
    const { logEnvValidationOnBoot } = await import("./lib/env/validate-env");
    await logEnvValidationOnBoot();
  }
}