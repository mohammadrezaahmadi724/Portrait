import { SITE_FONT_DEFAULT_KEY, SITE_FONT_PACKS, parseSiteFontKey } from "./registry.ts";

export function buildSiteFontCss(fontKey) {
  const key = parseSiteFontKey(fontKey);
  if (key === SITE_FONT_DEFAULT_KEY) return "";

  const pack = SITE_FONT_PACKS[key];
  if (!pack || pack.faces.length === 0) return "";

  const family = pack.cssFamily.match(/^"([^"]+)"/)?.[1] ?? pack.cssFamily;
  const blocks = pack.faces.map((face) => {
    const style = face.style ?? "normal";
    return `@font-face {
  font-family: "${family}";
  src: url("${face.file}") format("woff2");
  font-weight: ${face.weight};
  font-style: ${style};
  font-display: swap;
}`;
  });

  return `${blocks.join("\n\n")}

:root {
  --font-body: ${pack.cssFamily};
  --font-heading: ${pack.cssFamily};
  --site-font-family: ${pack.cssFamily};
}

body,
h1, h2, h3, h4, h5, h6,
button, input, textarea, select {
  font-family: var(--site-font-family, var(--font-body));
}
`;
}