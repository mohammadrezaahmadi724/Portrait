import React from "react";

/** @typedef {'index'|'about'|'team'|'service'|'service-details'|'blog'|'blog-details'|'project'} StyleOnePageId */

/**
 * @param {string} text
 */
function escapeHtmlText(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * @param {string} html
 * @param {{ email: string, address: string, phoneDisplay: string, phoneLink: string }} contact
 */
function applyContactPatchToFooterHtml(html, contact) {
  const email = escapeHtmlText(contact.email);
  const address = escapeHtmlText(contact.address);
  const phoneDisplay = `<bdi dir="ltr">${escapeHtmlText(contact.phoneDisplay)}</bdi>`;
  const phoneHref = escapeHtmlText(contact.phoneLink);
  let out = html;
  out = out.replace(
    'href="mailto:aivora@domain.com"><img src="assets/img/icon/email-icon.svg" alt="نماد">aivora@domain.com',
    `href="mailto:${email}"><img src="assets/img/icon/email-icon.svg" alt="نماد">${email}`
  );
  out = out.replace(
    '<span class="contact-method">4517 Washington, USA</span>',
    `<span class="contact-method">${address}</span>`
  );
  out = out.replace(
    '<a href="callto:+(1)12304528597"><img src="assets/img/icon/call-icon.svg" alt="نماد"></a>',
    `<a href="${phoneHref}"><img src="assets/img/icon/call-icon.svg" alt="نماد"></a>`
  );
  out = out.replace(
    '<a class="contact-method" href="callto:+(1)12304528597">+(1)1230 452 8597</a>',
    `<a class="contact-method" href="${phoneHref}">${phoneDisplay}</a>`
  );
  return out;
}

const BASE_FOOTER_LINES = ["    <!-- footer strt -->","    <footer class=\"footer footer-style-one pt-145 bg_img\" data-background=\"assets/img/bg/footer-bg.png\" >","        <div class=\"xb-footer-wrap\">","            <div class=\"xb-footer-heading wow zoomIn\" data-wow-delay=\"0ms\" data-wow-duration=\"600ms\">","                <h1 class=\"title\">Portrait</h1>","                <a class=\"mail\" href=\"mailto:aivora@domain.com\"><img src=\"assets/img/icon/email-icon.svg\" alt=\"نماد\">aivora@domain.com</a>","            </div>","            <div class=\"xb-footer-nav\">","                <div class=\"xb-footer-nav-item\">","                    <span class=\"sub-title\">چه می‌کنیم؟</span>","                    <h2 class=\"title\"><a href=\"service.html\">خدمات</a></h2>","                </div>","                <div class=\"xb-footer-nav-item\">","                    <span class=\"sub-title\">ما کیستیم؟</span>","                    <h2 class=\"title\"><a href=\"about.html\">درباره ما</a></h2>","                </div>","                <div class=\"xb-footer-nav-item\">","                    <span class=\"sub-title\">نحوه ارائه</span>","                    <h2 class=\"title\"><a href=\"contact.html\">تماس با ما</a></h2>","                </div>","                <div class=\"xb-footer-nav-item\">","                    <span class=\"sub-title\">در چه خوبیم؟</span>","                    <h2 class=\"title\"><a href=\"project.html\">پروژه‌های ما</a></h2>","                </div>","                <div class=\"xb-footer-nav-item\">","                    <span class=\"sub-title\">خبر؟</span>","                    <h2 class=\"title\"><a href=\"blog.html\">اخبار</a></h2>","                </div>","            </div>","            <div class=\"xb-social-media-wrap\">","                <div class=\"xb-social-media-item ul_li_between\">","                    <div class=\"xb-item--holder ul_li\">","                        <div class=\"xb-item--icon\">","                            <i class=\"fa-brands fa-facebook\"></i>","                        </div>","                        <span class=\"xb-item--name\">فیسبوک</span>","                    </div>","                    <span class=\"xb-item--arrow\">","                        <svg width=\"28\" height=\"28\" viewBox=\"0 0 28 28\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">","                        <rect x=\"5.06641\" y=\"19.2783\" width=\"20.5712\" height=\"2.61221\" transform=\"rotate(-40.2798 5.06641 19.2783)\" fill=\"white\" />","                        <rect x=\"7.97144\" y=\"6.54443\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 7.97144 6.54443)\" fill=\"white\" />","                        <rect x=\"11.6528\" y=\"6.84814\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 11.6528 6.84814)\" fill=\"white\" />","                        <rect x=\"15.3345\" y=\"7.15186\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 15.3345 7.15186)\" fill=\"white\" />","                        <rect x=\"18.7124\" y=\"11.1372\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.7124 11.1372)\" fill=\"white\" />","                        <rect x=\"18.4089\" y=\"14.8198\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.4089 14.8198)\" fill=\"white\" />","                        <rect x=\"18.1045\" y=\"18.501\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.1045 18.501)\" fill=\"white\" />","                        </svg>","                    </span>","                    <a class=\"xb-overlay\" href=\"#!\"></a>","                </div>","                <div class=\"xb-social-media-item ul_li_between\">","                    <div class=\"xb-item--holder ul_li\">","                        <div class=\"xb-item--icon\">","                            <svg width=\"19\" height=\"19\" viewBox=\"0 0 19 19\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">","                            <path d=\"M9.46973 0C14.6996 0 18.9395 4.25357 18.9395 9.5C18.9394 14.7464 14.6996 19 9.46973 19C4.24002 18.9998 8.74258e-05 14.7463 0 9.5C0 4.25366 4.23997 0.000150177 9.46973 0ZM8.27441 10.1201L4.02344 15.0771H4.98438L8.70117 10.7422L11.6709 15.0771H14.9131L10.5039 8.64062L14.5586 3.91309H13.5977L10.0771 8.01758L7.26562 3.91309H4.02344L8.27441 10.1201ZM13.5977 14.3848H12.1221L5.33008 4.63867H6.80566L13.5977 14.3848Z\" fill=\"#FFF\" />","                            </svg>","                        </div>","                        <span class=\"xb-item--name\">توییتر</span>","                    </div>","                    <span class=\"xb-item--arrow\">","                        <svg width=\"28\" height=\"28\" viewBox=\"0 0 28 28\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">","                        <rect x=\"5.06641\" y=\"19.2783\" width=\"20.5712\" height=\"2.61221\" transform=\"rotate(-40.2798 5.06641 19.2783)\" fill=\"white\" />","                        <rect x=\"7.97144\" y=\"6.54443\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 7.97144 6.54443)\" fill=\"white\" />","                        <rect x=\"11.6528\" y=\"6.84814\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 11.6528 6.84814)\" fill=\"white\" />","                        <rect x=\"15.3345\" y=\"7.15186\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 15.3345 7.15186)\" fill=\"white\" />","                        <rect x=\"18.7124\" y=\"11.1372\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.7124 11.1372)\" fill=\"white\" />","                        <rect x=\"18.4089\" y=\"14.8198\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.4089 14.8198)\" fill=\"white\" />","                        <rect x=\"18.1045\" y=\"18.501\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.1045 18.501)\" fill=\"white\" />","                        </svg>","                    </span>","                    <a class=\"xb-overlay\" href=\"#!\"></a>","                </div>","                <div class=\"xb-social-media-item ul_li_between\">","                    <div class=\"xb-item--holder ul_li\">","                        <div class=\"xb-item--icon\">","                            <i class=\"fa-brands fa-linkedin\"></i>","                        </div>","                        <span class=\"xb-item--name\">لینکدین</span>","                    </div>","                    <span class=\"xb-item--arrow\">","                        <svg width=\"28\" height=\"28\" viewBox=\"0 0 28 28\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">","                        <rect x=\"5.06641\" y=\"19.2783\" width=\"20.5712\" height=\"2.61221\" transform=\"rotate(-40.2798 5.06641 19.2783)\" fill=\"white\" />","                        <rect x=\"7.97144\" y=\"6.54443\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 7.97144 6.54443)\" fill=\"white\" />","                        <rect x=\"11.6528\" y=\"6.84814\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 11.6528 6.84814)\" fill=\"white\" />","                        <rect x=\"15.3345\" y=\"7.15186\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 15.3345 7.15186)\" fill=\"white\" />","                        <rect x=\"18.7124\" y=\"11.1372\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.7124 11.1372)\" fill=\"white\" />","                        <rect x=\"18.4089\" y=\"14.8198\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.4089 14.8198)\" fill=\"white\" />","                        <rect x=\"18.1045\" y=\"18.501\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.1045 18.501)\" fill=\"white\" />","                        </svg>","                    </span>","                    <a class=\"xb-overlay\" href=\"#!\"></a>","                </div>","                <div class=\"xb-social-media-item ul_li_between\">","                    <div class=\"xb-item--holder ul_li\">","                        <div class=\"xb-item--icon\">","                            <i class=\"fa-brands fa-square-youtube\"></i>","                        </div>","                        <span class=\"xb-item--name\">یوتیوب</span>","                    </div>","                    <span class=\"xb-item--arrow\">","                        <svg width=\"28\" height=\"28\" viewBox=\"0 0 28 28\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">","                        <rect x=\"5.06641\" y=\"19.2783\" width=\"20.5712\" height=\"2.61221\" transform=\"rotate(-40.2798 5.06641 19.2783)\" fill=\"white\" />","                        <rect x=\"7.97144\" y=\"6.54443\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 7.97144 6.54443)\" fill=\"white\" />","                        <rect x=\"11.6528\" y=\"6.84814\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 11.6528 6.84814)\" fill=\"white\" />","                        <rect x=\"15.3345\" y=\"7.15186\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 15.3345 7.15186)\" fill=\"white\" />","                        <rect x=\"18.7124\" y=\"11.1372\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.7124 11.1372)\" fill=\"white\" />","                        <rect x=\"18.4089\" y=\"14.8198\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.4089 14.8198)\" fill=\"white\" />","                        <rect x=\"18.1045\" y=\"18.501\" width=\"2.61221\" height=\"2.61221\" transform=\"rotate(-40.2798 18.1045 18.501)\" fill=\"white\" />","                        </svg>","                    </span>","                    <a class=\"xb-overlay\" href=\"#!\"></a>","                </div>","            </div>","            <div class=\"xb-footer-bottom\">","                <div class=\"contact-item\">","                    <img src=\"assets/img/icon/location-icon.svg\" alt=\"نماد\">","                    <span class=\"contact-method\">4517 Washington, USA</span>","                </div>","                <div class=\"contact-item copyright-item\">","                    <p>Copyright © 2025 <a href=\"index.html\">Portrait</a>, حقوق محفوظ است.</p>","                </div>","                <div class=\"contact-item\">","                    <a href=\"callto:+(1)12304528597\"><img src=\"assets/img/icon/call-icon.svg\" alt=\"نماد\"></a>","                    <a class=\"contact-method\" href=\"callto:+(1)12304528597\">+(1)1230 452 8597</a>","                </div>","            </div>","        </div>","    </footer>","    <!-- footer end -->"];

const FOOTER_PATCHES = {
  "index": [],
  "about": [
    [
      3,
      "            <div class=\"xb-footer-heading\">"
    ]
  ],
  "team": [
    [
      3,
      "            <div class=\"xb-footer-heading\">"
    ]
  ],
  "service": [
    [
      3,
      "            <div class=\"xb-footer-heading\">"
    ]
  ],
  "service-details": [
    [
      3,
      "            <div class=\"xb-footer-heading\">"
    ]
  ],
  "blog": [
    [
      3,
      "            <div class=\"xb-footer-heading\">"
    ]
  ],
  "blog-details": [
    [
      3,
      "            <div class=\"xb-footer-heading\">"
    ]
  ],
  "project": [
    [
      3,
      "            <div class=\"xb-footer-heading\">"
    ]
  ]
};


function parseHtmlToReact(html) {
  const VOID = new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
  const roots = [];
  const stack = [{ tag: null, children: roots }];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z0-9:-]+)(\s[^>]*)?\/?>|([^<]+)/g;
  let m;
  while ((m = re.exec(html)) !== null) {
  if (m[1] === "/") {
      const name = m[2].toLowerCase();
      while (stack.length > 1) {
        const top = stack.pop();
        if (top.tag === name) break;
      }
      continue;
    }
    if (m[2]) {
      const name = m[2].toLowerCase();
      const selfClose = /\/>$/.test(m[0]) || VOID.has(name);
      const props = parseAttrs(m[3] || "");
      const node = { tag: name, props, children: [] };
      stack[stack.length - 1].children.push(node);
      if (!selfClose) stack.push(node);
      continue;
    }
    const text = m[4];
    if (text && text.length) stack[stack.length - 1].children.push({ text });
  }
  function toEl(n, key) {
    if (n.text != null) return n.text;
    const { tag, props, children } = n;
    const ch = children.map((c, i) => toEl(c, i));
    return React.createElement(tag, { ...props, key }, ch.length === 1 ? ch[0] : ch);
  }
  return roots.map((n, i) => toEl(n, i));
}

function parseAttrs(s) {
  const props = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const name = m[1];
    const val = m[3] !== undefined ? m[3] : m[4];
    if (name === "class") props.className = val;
    else if (name === "for") props.htmlFor = val;
    else props[name] = val;
  }
  return props;
}


/**
 * @param {StyleOnePageId} pageId
 * @param {boolean} [footerWow]
 * @param {{ contact?: { email: string, address: string, phoneDisplay: string, phoneLink: string } }} [options]
 */
export function renderSiteFooterHtml(pageId, footerWow = pageId === "index", options) {
  const patches = FOOTER_PATCHES[pageId] || [];
  const lines = BASE_FOOTER_LINES.slice();
  for (const [idx, line] of patches) {
    if (idx < lines.length) lines[idx] = line;
  }
  if (footerWow === false) {
    const wowIdx = lines.findIndex((l) => l.includes("xb-footer-heading wow"));
    if (wowIdx >= 0) {
      lines[wowIdx] = '            <div class="xb-footer-heading">';
    }
  }
  let html = lines.join("\n");
  if (options?.contact) {
    html = applyContactPatchToFooterHtml(html, options.contact);
  }
  return html;
}

/**
 * @param {{ pageId: StyleOnePageId, footerWow?: boolean }} props
 */
export function SiteFooter({ pageId, footerWow }) {
  const wow = footerWow !== undefined ? footerWow : pageId === "index";
  const html = renderSiteFooterHtml(pageId, wow);
  const nodes = parseHtmlToReact(html);
  return React.createElement(React.Fragment, null, ...nodes);
}
