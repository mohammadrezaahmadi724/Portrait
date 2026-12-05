import type { MetadataRoute } from "next";
import { isModuleEnabled } from "../lib/modules/registry";
import { getSiteUrl } from "../lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!(await isModuleEnabled("seo_cms"))) {
    return [];
  }
  const base = getSiteUrl();
  const staticPaths = [
    "/",
    "/about.html",
    "/contact.html",
    "/team.html",
    "/service.html",
    "/blog.html",
    "/project.html",
    "/ai-chatbot.html",
    "/career.html",
  ];
  return staticPaths.map((path) => ({
    url: `${base}${path === "/" ? "/" : path}`,
    lastModified: new Date(),
  }));
}