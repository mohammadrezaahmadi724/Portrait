import type { MetadataRoute } from "next";
import { isModuleEnabled } from "../lib/modules/registry";
import { getSiteUrl } from "../lib/site-url";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = getSiteUrl();
  const sitemapOn = await isModuleEnabled("seo_cms");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/panel/", "/api/", "/portrait-shop/", "/payment-required"],
    },
    sitemap: sitemapOn ? `${base}/sitemap.xml` : undefined,
  };
}