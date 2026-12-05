# docs-quotes.md — مأموریت ۳۰

## ALTCHA 3.x — ویجت

منبع: `node_modules/altcha/README.md`

> ```html
> <altcha-widget challenge="https://..."></altcha-widget>
> ```
>
> - **`challenge`**: The challenge data or the URL to fetch a new challenge from.

## ALTCHA — payload ویجت (base64)

منبع عملی: payload ارسالی فرم در مرورگر با پیشوند `eyJ` (JSON base64url) — در `lib/captcha/altcha.ts` با `Buffer.from(..., "base64url")` قبل از `JSON.parse` دیکد می‌شود.