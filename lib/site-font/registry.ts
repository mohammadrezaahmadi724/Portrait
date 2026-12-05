export type SiteFontFace = {
  weight: number;
  file: string;
  style?: "normal" | "italic";
};

export type SiteFontPack = {
  key: string;
  label: string;
  cssFamily: string;
  faces: SiteFontFace[];
};

export const SITE_FONT_DEFAULT_KEY = "default";

export const SITE_FONT_PACKS: Record<string, SiteFontPack> = {
  default: {
    key: "default",
    label: "Yekan Bakh (پیش‌فرض قالب)",
    cssFamily: '"Yekan Bakh FaNum VF", sans-serif',
    faces: [],
  },
  "kalameh-fanum": {
    key: "kalameh-fanum",
    label: "Kalameh Web FaNum",
    cssFamily: '"Kalameh Web FaNum", sans-serif',
    faces: [
      { weight: 400, file: "/assets/fonts/kalamenum/KalamehWebFaNum-Regular.woff2" },
      { weight: 500, file: "/assets/fonts/kalamenum/KalamehWebFaNum-Medium.woff2" },
      { weight: 600, file: "/assets/fonts/kalamenum/KalamehWebFaNum-SemiBold.woff2" },
      { weight: 700, file: "/assets/fonts/kalamenum/KalamehWebFaNum-Bold.woff2" },
      { weight: 800, file: "/assets/fonts/kalamenum/KalamehWebFaNum-ExtraBold.woff2" },
    ],
  },
};

export const SITE_FONT_KEYS = Object.keys(SITE_FONT_PACKS) as string[];

export function parseSiteFontKey(raw: string | null | undefined): string {
  const key = (raw ?? "").trim() || SITE_FONT_DEFAULT_KEY;
  if (!SITE_FONT_PACKS[key]) return SITE_FONT_DEFAULT_KEY;
  return key;
}

export function listSiteFontOptions(): { key: string; label: string }[] {
  return SITE_FONT_KEYS.map((key) => ({
    key,
    label: SITE_FONT_PACKS[key]!.label,
  }));
}