# package-diff — مأموریت ۲۵ (استثنای nodemailer)

## package.json

- `nodemailer`: `6.9.16` → `10.6.3` (pin دقیق)
- `@types/nodemailer`: حذف شد (`devDependencies`)

سایر وابستگی‌ها تغییر نکردند.

## npm audit

`npm audit --omit=dev` روی mirror فعلی (`registry.npmmirror.com`) خطای `NOT_IMPLEMENTED` برای endpoint امنیتی داد — **نیازمند بررسی** روی registry.npmjs.org.

## nodemailer 10 در کد

- `lib/email/smtp-adapter.ts`: `createTransport({ url, disableFileAccess, disableUrlAccess, connectionTimeout, … })`