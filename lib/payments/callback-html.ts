export function paymentCallbackHtml(input: {
  title: string;
  message: string;
  orderId?: string;
}) {
  const orderLine = input.orderId
    ? `<p class="muted">شناسه سفارش: ${escapeHtml(input.orderId)}</p>`
    : "";
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta name="robots" content="noindex,nofollow"/>
<title>${escapeHtml(input.title)}</title>
<style>
body{font-family:system-ui,sans-serif;max-width:32rem;margin:3rem auto;padding:0 1rem;line-height:1.7}
h1{font-size:1.25rem}
.muted{color:#555}
a{color:#0a5}
</style>
</head>
<body>
<h1>${escapeHtml(input.title)}</h1>
<p>${escapeHtml(input.message)}</p>
${orderLine}
<p><a href="/portrait-shop">بازگشت به فروشگاه</a></p>
</body>
</html>`;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}