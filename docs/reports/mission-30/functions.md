# functions.md — مأموریت ۳۰

| قابلیت | فایل |
|--------|------|
| مرورگر بدون پکیج | `scripts/browser/find-browser.mjs`, `cli.mjs`, `cdp.mjs` |
| baseline سرور legacy | `scripts/browser/legacy-baseline-server.mjs` |
| هدر/فوتر وفادار | `lib/site-chrome/faithful-header.tsx`, `faithful-footer.tsx` |
| rewrite URL/asset | `lib/site-chrome/rewrite-legacy-urls.ts` |
| HTML→React بدون innerHTML | `lib/site-html/parse-html-to-react.tsx` |
| JS قالب | `lib/portrait-chrome/template-scripts.tsx` |
| session هدر | `app/api/auth/session/route.ts`, `session-cookie.ts` path `/` |
| captcha base64 | `lib/captcha/altcha.ts` |
| مقاله/پروژه عمومی | `load-articles-public.ts`, `blog/[slug]`, `project/[slug]` |
| sitemap تمیز | `app/sitemap.ts` |