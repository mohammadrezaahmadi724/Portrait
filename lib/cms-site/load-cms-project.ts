import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { cmsProjects } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { loadCmsSitePage } from "./load-page";
import { cmsString, findCmsSection } from "./section-data";

export type PublicCmsProject = {
  slug: string;
  title: string;
  summary: string;
  bodyHtml: string;
  imageUrl: string;
  seoTitle: string | null;
  seoDescription: string | null;
  meta: Array<{ label: string; value: string }>;
  requirementItems: string[];
  outcomeHtml: string;
};

function projectFromSection(
  data: Record<string, unknown>,
  slug: string
): PublicCmsProject | null {
  const title = cmsString(data.title);
  if (!title) return null;
  return {
    slug: cmsString(data.slug, slug),
    title,
    summary: cmsString(data.summary),
    bodyHtml: cmsString(data.bodyHtml ?? data.body_html ?? data.body),
    imageUrl: cmsString(data.imageUrl ?? data.image_url),
    seoTitle: cmsString(data.seoTitle) || null,
    seoDescription: cmsString(data.seoDescription) || null,
    meta: [],
    requirementItems: [],
    outcomeHtml: "",
  };
}

export async function loadPublicCmsProjectBySlug(
  slug: string | undefined
): Promise<PublicCmsProject | null> {
  const normalized = slug?.trim();
  if (!normalized) return null;

  if (await isModuleEnabled("cms_projects")) {
    const db = getDb();
    if (db) {
      const [row] = await db
        .select()
        .from(cmsProjects)
        .where(and(eq(cmsProjects.slug, normalized), eq(cmsProjects.published, true)))
        .limit(1);
      if (row) {
        return {
          slug: row.slug,
          title: row.title,
          summary: row.summary ?? "",
          bodyHtml: row.bodyHtml ?? "",
          imageUrl: row.imageUrl ?? "",
          seoTitle: row.seoTitle,
          seoDescription: row.seoDescription,
          meta: [],
          requirementItems: [],
          outcomeHtml: "",
        };
      }
    }
  }

  const page = await loadCmsSitePage("/project-details.html");
  if (!page) return null;
  const section = findCmsSection(page.sections, "project-details");
  if (!section) return null;
  const sectionSlug = cmsString(section.data.slug);
  if (sectionSlug && sectionSlug !== normalized) return null;
  return projectFromSection(section.data, normalized);
}