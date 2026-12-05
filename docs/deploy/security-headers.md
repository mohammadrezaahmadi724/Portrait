# هدرهای امنیتی

`next.config.mjs` و routeهای HTML قفل‌اند؛ middleware ممنوع.

## اعمال‌شده در مأموریت ۲۷

- `GET /api/health`: `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`

## نیازمند تصمیم / فایل قفل

| هدر | مانع |
| --- | --- |
| CSP | اسکریپت‌های inline قالب و `/_next/static` — نیاز به nonce یا فایل قفل |
| HSTS | معمولاً در لایهٔ reverse proxy |
| `frame-ancestors` | `next.config.mjs` |
| Permissions-Policy | `next.config.mjs` |

CSP روی قالب: WOW/ jQuery inline و assetهای نسبی — بدون nonce شکست می‌خورد.