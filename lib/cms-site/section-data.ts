import type { CmsSiteSection } from "./load-page";

export function findCmsSection(sections: CmsSiteSection[], sectionType: string) {
  return sections.find((s) => s.sectionType === sectionType);
}

export function cmsSectionData(
  sections: CmsSiteSection[],
  sectionType: string
): Record<string, unknown> {
  return findCmsSection(sections, sectionType)?.data ?? {};
}

export function cmsString(value: unknown, fallback = ""): string {
  if (value == null || value === "") return fallback;
  return String(value);
}

export function cmsStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item)).filter(Boolean);
}

export function cmsRecordList(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Record<string, unknown> => {
    return item != null && typeof item === "object" && !Array.isArray(item);
  });
}