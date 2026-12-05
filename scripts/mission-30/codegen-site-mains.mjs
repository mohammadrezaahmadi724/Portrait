/**
 * One-time codegen: page-source → lib/site-public/generated/<page>/sections.tsx
 * Run before deleting page-source; runtime must not read HTML files.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outRoot = path.join(root, "lib/site-public/generated");

const HREF_MAP = {
  "index.html": "/",
  "about.html": "/about",
  "team.html": "/team",
  "service.html": "/service",
  "service-details.html": "/service/details",
  "blog.html": "/blog",
  "blog-details.html": "/blog",
  "project.html": "/project",
  "project-details.html": "/project",
  "contact.html": "/contact",
  "ai-marketing.html": "/ai-marketing",
  "ai-chatbot.html": "/ai-chatbot",
  "career.html": "/career",
  "career-details.html": "/career",
  "privacy-policy.html": "/privacy-policy",
  "terms-conditions.html": "/terms-conditions",
};

function rewriteHtml(html) {
  let out = html;
  for (const [file, p] of Object.entries(HREF_MAP)) {
    out = out.replaceAll(`href="${file}"`, `href="${p}"`);
    out = out.replaceAll(`href='${file}'`, `href='${p}'`);
  }
  out = out.replaceAll('href="assets/', 'href="/assets/');
  out = out.replaceAll("href='assets/", "href='/assets/");
  out = out.replaceAll('src="assets/', 'src="/assets/');
  out = out.replaceAll("src='assets/", "src='/assets/");
  out = out.replaceAll('data-background="assets/', 'data-background="/assets/');
  out = out.replaceAll('url(assets/', 'url(/assets/');
  return out;
}

const HEADER_END = "<!-- header end -->";
const FOOTER_START = "<!-- footer strt -->";

function extractMain(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);
  const headerEnd = lines.findIndex((l) => l.includes(HEADER_END));
  const footerStart = lines.findIndex((l) => l.includes(FOOTER_START));
  if (headerEnd < 0 || footerStart < 0) throw new Error(`markers missing ${filePath}`);
  return rewriteHtml(lines.slice(headerEnd + 1, footerStart).join("\n"));
}

const PAGES = [
  { id: "index", src: path.join(root, "public", "index.html") },
  { id: "about", src: path.join(root, "page-source", "about.html") },
  { id: "team", src: path.join(root, "page-source", "team.html") },
  { id: "service", src: path.join(root, "page-source", "service.html") },
  { id: "service-details", src: path.join(root, "page-source", "service-details.html") },
  { id: "blog", src: path.join(root, "page-source", "blog.html") },
  { id: "blog-details", src: path.join(root, "page-source", "blog-details.html") },
  { id: "project", src: path.join(root, "page-source", "project.html") },
  { id: "ai-marketing", src: path.join(root, "page-source", "ai-marketing.html") },
];

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

function escText(t) {
  return t.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
}

const BOOL_ATTR = new Set([
  "hidden",
  "disabled",
  "checked",
  "selected",
  "readonly",
  "multiple",
  "required",
  "autofocus",
]);

const SVG_TAG = {
  lineargradient: "linearGradient",
  clippath: "clipPath",
  radialgradient: "radialGradient",
  foreignobject: "foreignObject",
};

function parseAttrs(s) {
  const props = [];
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const name = m[1];
    const raw = m[3] ?? m[4] ?? "";
    const val = raw.replace(/"/g, "&quot;");
    if (BOOL_ATTR.has(name) && (raw === name || raw === "")) {
      props.push(name);
      continue;
    }
    if (
      (name === "loop" || name === "muted" || name === "controls" || name === "defer" || name === "async") &&
      raw === ""
    ) {
      props.push(name);
      continue;
    }
    if (name === "playsinline" && raw === "") {
      props.push("playsInline");
      continue;
    }
    if (name === "autoplay" && raw === "") {
      props.push("autoPlay");
      continue;
    }
    if (name === "class") props.push(`className="${val}"`);
    else if (name === "for") props.push(`htmlFor="${val}"`);
    else if (name === "stroke-width") props.push(`strokeWidth="${val}"`);
    else if (name === "stroke-linecap") props.push(`strokeLinecap="${val}"`);
    else if (name === "stroke-linejoin") props.push(`strokeLinejoin="${val}"`);
    else if (name === "stroke-dasharray") props.push(`strokeDasharray="${val}"`);
    else if (name === "stroke-dashoffset") props.push(`strokeDashoffset="${val}"`);
    else if (name === "stop-color") props.push(`stopColor="${val}"`);
    else if (name === "stop-opacity") props.push(`stopOpacity="${val}"`);
    else if (name === "fill-opacity") props.push(`fillOpacity="${val}"`);
    else if (name === "stroke-opacity") props.push(`strokeOpacity="${val}"`);
    else if (name === "fill-rule") props.push(`fillRule="${val}"`);
    else if (name === "clip-rule") props.push(`clipRule="${val}"`);
    else if (name === "viewbox") props.push(`viewBox="${val}"`);
    else if (name === "referrerpolicy") props.push(`referrerPolicy="${val}"`);
    else if (name === "allowfullscreen") props.push(`allowFullScreen`);
    else if (name === "xmlns") props.push(`xmlns="${val}"`);
    else props.push(`${name}="${val}"`);
  }
  return props.join(" ");
}

function htmlToJsx(html, indent = 4) {
  const pad = (n) => " ".repeat(n);
  const roots = [];
  const stack = [{ children: roots }];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z0-9:-]+)(\s[^>]*)?\/?>|([^<]+)/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (m[1] === "/") {
      stack.pop();
      continue;
    }
    if (m[2]) {
      let tag = m[2].toLowerCase();
      tag = SVG_TAG[tag] ?? tag;
      const selfClose = /\/>$/.test(m[0]) || VOID.has(tag.toLowerCase());
      const attrs = parseAttrs(m[3] || "");
      const node = { tag, attrs, children: [], selfClose };
      stack[stack.length - 1].children.push(node);
      if (!selfClose) stack.push(node);
      continue;
    }
    const text = m[4];
    if (text && text.trim()) stack[stack.length - 1].children.push({ text: text });
  }

  function emit(nodes, level) {
    let out = "";
    for (const n of nodes) {
      if (n.text != null) {
        out += `${pad(level)}{${JSON.stringify(n.text)}}\n`;
        continue;
      }
      const attr = n.attrs ? ` ${n.attrs}` : "";
      if (n.selfClose || n.children.length === 0) {
        out += `${pad(level)}<${n.tag}${attr} />\n`;
        continue;
      }
      out += `${pad(level)}<${n.tag}${attr}>\n${emit(n.children, level + 2)}${pad(level)}</${n.tag}>\n`;
    }
    return out;
  }
  return emit(roots, indent);
}

for (const page of PAGES) {
  const main = extractMain(page.src);
  const parts = main.split(/(?=\s*<section\b)/i).filter((p) => p.trim());
  const dir = path.join(outRoot, page.id);
  fs.mkdirSync(dir, { recursive: true });
  const sectionExports = [];
  parts.forEach((part, i) => {
    const jsx = htmlToJsx(part.trim());
    const name = `Section${i}`;
    sectionExports.push(name);
    fs.writeFileSync(
      path.join(dir, `${name}.tsx`),
      `/* codegen from legacy main — do not edit by hand */\nexport function ${name}() {\n  return (\n    <>\n${jsx}    </>\n  );\n}\n`,
      "utf8"
    );
  });
  const imports = sectionExports.map((n, i) => `import { ${n} } from "./${n}";`).join("\n");
  const body = sectionExports.map((n) => `      <${n} />`).join("\n");
  fs.writeFileSync(
    path.join(dir, "page-main.tsx"),
    `${imports}\n\nexport function ${page.id
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join("")}PageMain() {\n  return (\n    <>\n${body}\n    </>\n  );\n}\n`,
    "utf8"
  );
}

console.log(JSON.stringify({ ok: true, outRoot, pages: PAGES.map((p) => p.id) }));