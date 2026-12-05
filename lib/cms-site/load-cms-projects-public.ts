import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { cmsProjects } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export async function loadPublishedCmsProjectSlugs(): Promise<string[]> {
  if (!(await isModuleEnabled("cms_projects"))) return [];
  const db = getDb();
  if (!db) return [];
  const rows = await db
    .select({ slug: cmsProjects.slug })
    .from(cmsProjects)
    .where(eq(cmsProjects.published, true));
  return rows.map((r) => r.slug);
}