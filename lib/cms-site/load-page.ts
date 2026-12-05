import { asc, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { cmsSitePages, cmsSiteSections } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { validateCmsSectionData } from "./validate-section";

export type CmsSiteSection = {
  sectionType: string;
  sortOrder: number;
  data: Record<string, unknown>;
};

export async function loadCmsSitePage(urlPath: string) {
  if (!(await isModuleEnabled("cms_site_pages"))) return null;
  const db = getDb();
  if (!db) return null;
  const [page] = await db
    .select()
    .from(cmsSitePages)
    .where(eq(cmsSitePages.urlPath, urlPath))
    .limit(1);
  if (!page || page.status !== "published") return null;
  const sections = await db
    .select()
    .from(cmsSiteSections)
    .where(eq(cmsSiteSections.pageId, page.id))
    .orderBy(asc(cmsSiteSections.sortOrder));
  return {
    title: page.title,
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    canonicalUrl: page.canonicalUrl,
    sections: sections.map((s) => {
      const v = validateCmsSectionData(s.sectionType, s.data);
      return {
        sectionType: s.sectionType,
        sortOrder: s.sortOrder,
        data: v.ok ? v.data : {},
      };
    }),
  };
}