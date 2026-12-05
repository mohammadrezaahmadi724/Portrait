# tests.md

## package.json (diff مأموریت ۲۳)

```json
{
  "name": "portrait",
  "private": true,
  "engines": {
    "node": "24.22.3"
  },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate"
  },
  "dependencies": {
    "drizzle-orm": "^0.45.4",
    "next": "16.5.0",
    "nodemailer": "6.9.16",
    "postgres": "^4.2.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@types/node": "26.6.11",
    "@types/nodemailer": "6.4.17",
    "@types/react": "19.3.3",
    "drizzle-kit": "^0.31.11",
    "typescript": "7.0.2"
  }
}

```

## package-lock excerpt (nodemailer)

```
node_modules/@types/nodemailer
{
  "version": "6.4.17",
  "resolved": "https://registry.npmmirror.com/@types/nodemailer/-/nodemailer-6.4.17.tgz",
  "integrity": "sha512-I9CCaIp6DTldEg7vyUTZi8+9Vo0hi1/T8gv3C89yk1rSAAzoKQ8H8ki/jBYJSFoH/BisgLP8tkZMlQ91CIquww==",
  "dev": true,
  "license": "MIT",
  "dependencies": {
    "@types/node": "*"
  }
}

node_modules/nodemailer
{
  "version": "6.9.16",
  "resolved": "https://registry.npmmirror.com/nodemailer/-/nodemailer-6.9.16.tgz",
  "integrity": "sha512-psAuZdTIRN08HKVd/E8ObdV6NO7NTBY3KsC30F7M4H1OnmLCUNaS56FpYxyb26zWLSyYF9Ozch9KYHhHegsiOQ==",
  "license": "MIT-0",
  "engines": {
    "node": ">=6.0.0"
  }
}


```

## node --test

```
(node:14096) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/portrait-chrome/absolutize-urls.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ absolutize href src and data-background (0.9805ms)
(node:24764) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/http/client-ip.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ xff hops selects client ip (spoof, real) (0.8771ms)
(node:19820) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/http/content-disposition.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ encodes quotes and parens in filename* (1.4962ms)
(node:30576) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/export/csv-utf8-bom.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ csv utf8 bom (40.5573ms)
(node:13528) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/export/csv-utf8-bom.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ csv injection neutralize (42.1879ms)
(node:24016) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/money/decimal-rial.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ usdToIrrRounded half-up (0.9231ms)
(node:30848) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/email/subscriber-token-ops.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ unsubscribeByTokenHash without db (236.4064ms)
✔ unsubscribeByTokenHash calls db update (0.425ms)
✔ confirmEmailSubscriber without db (0.2731ms)
(node:10968) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/panel/page-access-eval.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ panel access checks module before user (39.8701ms)
✔ customer portal module before user (0.4433ms)
(node:24820) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/partner/webhook-sign.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ partner webhook hmac (50.7764ms)
(node:10844) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/payments/zarinpal-open-statuses.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ reconcile includes expired status (36.861ms)
✔ isPaymentTooOldForReconcile (5.0163ms)
(node:26588) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/email/list-unsubscribe-headers.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ RFC 8058 list-unsubscribe headers (38.5503ms)
(node:28256) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/sms/normalize-mobile.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ normalize sms.ir mobile (45.4952ms)
(node:15876) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/sms/sms-ir-status.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ sms status 0 retries (37.0032ms)
(node:28804) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/sms/sms-ir-status.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ sms.ir status classification (39.3005ms)
(node:30436) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/tickets/author-label.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ ticket message author label (33.8835ms)
(node:19264) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/content/article-toc.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ toc from h2 h3 (1.3561ms)
(node:18280) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/subscriptions/upgrade-proration.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ upgrade proration cases (34.3006ms)
(node:9344) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/payments/zarinpal-verify-codes.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ retry -12 and -52 (1.0385ms)
✔ -51 fails only after age threshold (0.1752ms)
(node:4804) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///D:/had%20va%20bz1%20bz2/bz52Portrait/Portrait/lib/payments/zarinpal-open-statuses.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\D:\had va bz1 bz2\bz52Portrait\Portrait\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ expired status is eligible for verify finalize (30.1701ms)
ℹ tests 24
ℹ suites 0
ℹ pass 24
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 383.0678


```

exit: 0

## smoke-http

```
smoke base: http://localhost:3000

STATUS FAIL GET /panel: got 404 want 307

```

exit: 1
