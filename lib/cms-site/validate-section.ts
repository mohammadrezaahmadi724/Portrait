export type SectionValidationResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; code: string };

const MAX_TEXT = 8000;

export function validateCmsSectionData(
  sectionType: string,
  raw: unknown
): SectionValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, code: "invalid_data" };
  }
  const data = raw as Record<string, unknown>;

  if (sectionType === "contact") {
    const intro = String(data.intro ?? "").slice(0, MAX_TEXT);
    return { ok: true, data: { intro } };
  }
  if (sectionType === "hero") {
    return {
      ok: true,
      data: {
        title: String(data.title ?? "").slice(0, 200),
        subtitle: String(data.subtitle ?? "").slice(0, 500),
      },
    };
  }
  if (sectionType === "faq") {
    const items = Array.isArray(data.items) ? data.items.slice(0, 40) : [];
    return {
      ok: true,
      data: {
        items: items.map((it) => {
          const row = it as Record<string, unknown>;
          return {
            q: String(row.q ?? "").slice(0, 300),
            a: String(row.a ?? "").slice(0, 2000),
          };
        }),
      },
    };
  }

  const safe: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (typeof v === "string") safe[k] = v.slice(0, MAX_TEXT);
    else if (typeof v === "number" || typeof v === "boolean") safe[k] = v;
  }
  return { ok: true, data: safe };
}