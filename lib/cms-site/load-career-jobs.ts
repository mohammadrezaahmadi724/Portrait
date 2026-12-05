import { loadCmsSitePage } from "./load-page";
import {
  cmsRecordList,
  cmsString,
  cmsStringList,
  findCmsSection,
} from "./section-data";

export type PublicCareerJob = {
  slug: string;
  title: string;
  location: string;
  employmentType: string;
  category: string;
  department: string;
  intro: string;
  meta: Array<{ label: string; value: string }>;
  blocks: Array<{ title: string; items: string[] }>;
};

function normalizeJob(raw: Record<string, unknown>, index: number): PublicCareerJob | null {
  const title = cmsString(raw.title);
  if (!title) return null;
  const slug = cmsString(raw.slug, `job-${index + 1}`);
  const meta = cmsRecordList(raw.meta).map((row, i) => ({
    label: cmsString(row.label, `فیلد ${i + 1}`),
    value: cmsString(row.value),
  }));
  const blocks = cmsRecordList(raw.blocks).map((row, i) => ({
    title: cmsString(row.title, `بخش ${i + 1}`),
    items: cmsStringList(row.items),
  }));
  return {
    slug,
    title,
    location: cmsString(raw.location),
    employmentType: cmsString(raw.employmentType ?? raw.employment_type),
    category: cmsString(raw.category),
    department: cmsString(raw.department),
    intro: cmsString(raw.intro ?? raw.summary ?? raw.body),
    meta,
    blocks,
  };
}

function jobsFromSectionData(data: Record<string, unknown>): PublicCareerJob[] {
  const lists = [data.jobs, data.items, data.positions];
  for (const list of lists) {
    const jobs = cmsRecordList(list)
      .map(normalizeJob)
      .filter((j): j is PublicCareerJob => j != null);
    if (jobs.length > 0) return jobs;
  }
  const single = normalizeJob(data, 0);
  return single ? [single] : [];
}

export async function loadCmsCareerJobs(): Promise<PublicCareerJob[]> {
  const page = await loadCmsSitePage("/career.html");
  if (!page) return [];
  const jobSection = findCmsSection(page.sections, "job_section");
  if (jobSection) {
    const jobs = jobsFromSectionData(jobSection.data);
    if (jobs.length > 0) return jobs;
  }
  return [];
}

export async function loadCmsCareerJobBySlug(
  slug: string | undefined
): Promise<PublicCareerJob | null> {
  if (!slug?.trim()) return null;
  const fromList = (await loadCmsCareerJobs()).find((j) => j.slug === slug);
  if (fromList) return fromList;

  const detailPage = await loadCmsSitePage("/career-details.html");
  if (!detailPage) return null;

  for (const section of detailPage.sections) {
    if (section.sectionType !== "career-details" && section.sectionType !== "job") {
      continue;
    }
    const sectionSlug = cmsString(section.data.slug);
    if (sectionSlug && sectionSlug !== slug) continue;
    const jobs = jobsFromSectionData(section.data);
    const match = jobs.find((j) => j.slug === slug) ?? jobs[0];
    if (match) return match;
  }
  return null;
}