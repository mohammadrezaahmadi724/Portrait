import type { MetadataRoute } from "next";
import { isModuleEnabled } from "../lib/modules/registry";
import { getSiteUrl } from "../lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!(await isModuleEnabled("seo_cms"))) {
    return [];
  }
  const base = getSiteUrl();
  const { loadPublishedArticleSlugs } = await import("../lib/cms-site/load-articles-public");
  const { loadPublishedCmsProjectSlugs } = await import("../lib/cms-site/load-cms-projects-public");

  const staticPaths = [
    "/",
    "/about",
    "/contact",
    "/team",
    "/service",
    "/blog",
    "/project",
    "/ai-chatbot",
    "/ai-marketing",
    "/career",
    "/privacy-policy",
    "/terms-conditions",
    "/login",
  ];
  const articleSlugs = await loadPublishedArticleSlugs();
  const projectSlugs = await loadPublishedCmsProjectSlugs();

  return [
    ...staticPaths.map((path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
    })),
    ...articleSlugs.map((slug) => ({
      url: `${base}/blog/${slug}`,
      lastModified: new Date(),
    })),
    ...projectSlugs.map((slug) => ({
      url: `${base}/project/${slug}`,
      lastModified: new Date(),
    })),
  ];
}