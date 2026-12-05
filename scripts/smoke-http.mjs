import crypto from "crypto";

const BASE = process.env.SMOKE_BASE ?? "http://localhost:3000";

const HASH_PATHS = [
  ["/", "A7AA3F740A72DE8F5AE9931A11E418E9010DDB3145E87ADEF0890B41D2D40A8A", 242751],
  ["/a.params.html", "E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855", 0],
  ["/about.html", "6CB1F546DD837B15F78C37B629740ABF4DFB139689D89F38BA7E1C9C79FFA8C9", 101351],
  ["/ai-chatbot.html", "9124BDEF51C4B12A952B2E6AD6BF6B7B6E840896BAD30C9380E94DEB88C5D3F6", 158743],
  ["/ai-marketing.html", "07589FC99AB34DC262ADE1012FB4743588B10B9E53166E43AE6A66A9CA76879F", 121541],
  ["/blog-details.html", "936A95543113026472E3E768AC8FB01B7E0623EF8EF477EAE6A52B5BFDAA4A8D", 111572],
  ["/blog.html", "CFDE86A84D3B270CC4A444EAF8A0F1EAF7F93DAE4D2FFDEB33E97F9759D50352", 110902],
  ["/career-details.html", "98CBD8293E1AD7716466E243B03F6E1413F5689F43623D37D547D669E0A6BF5B", 81365],
  ["/career.html", "4C545CFCF6D7F6196C114CEB2149D71EAE47FAEC266DC335747A6D46450CBBFD", 100790],
  ["/contact.html", "940C4A0063681786B34C1BFA7DFBA823A68164D045CFDD5D4ADA0B43429FA72B", 79834],
  ["/e.html", "E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855", 0],
  ["/index04b9.html", "BB568D3C4C323DCDB9320D3C77CE5F94BE4B83FAD90092B51547526D719E32A3", 239703],
  ["/privacy-policy.html", "7E7B316DAC87E59BC1CEC124F75D950BCC125D886501BCDED699D8E7CB998DFB", 2970],
  ["/project-details.html", "7069F2E06613834B8DADFA9450107E353B4C1B5EAB989DEA141CB493B6DA52F1", 86103],
  ["/project.html", "F06F27A7FB5A2AE85EE2EA0295820A691D6BBAFA87FDDF9A591F038F92AB4525", 94826],
  ["/service-details.html", "9EA2379E4466B9F88DC069843B6605906B3534B1B55B1019B4F42F07473911BA", 92780],
  ["/service.html", "7F8E6D89767D57FFDCB84283788A55179DC4C7C229C02CBCFA259A4EE47C73FE", 87403],
  ["/team.html", "549972AE46B7252BC84009481052309C5466937539FCB1722264D2A2CE8C254E", 80522],
  ["/terms-conditions.html", "7E7B316DAC87E59BC1CEC124F75D950BCC125D886501BCDED699D8E7CB998DFB", 2970],
];

const STATUS_EXPECT = [
  ["/panel", 307, "GET"],
  ["/payment-required", 402, "GET"],
  ["/portrait-shop", 404, "GET"],
  ["/portrait-shop/payment-result", 404, "GET"],
  ["/portrait-shop/pay", 404, "GET"],
  ["/api/webhooks/telegram/orders", 410, "POST"],
  ["/api/webhooks/bale/orders", 501, "POST"],
  ["/no-such-path-mission20", 404, "GET"],
];

async function sha(body) {
  return crypto.createHash("sha256").update(body).digest("hex").toUpperCase();
}

let failed = 0;
console.log("smoke base:", BASE);

for (const [path, expHash, expBytes] of HASH_PATHS) {
  const res = await fetch(BASE + path);
  const buf = Buffer.from(await res.arrayBuffer());
  const h = await sha(buf);
  if (h !== expHash || buf.length !== expBytes || res.status !== 200) {
    console.error(`HASH FAIL ${path}: status=${res.status} sha=${h} bytes=${buf.length}`);
    failed++;
  }
}

for (const [path, code, method] of STATUS_EXPECT) {
  const res = await fetch(BASE + path, { method, redirect: "manual" });
  if (res.status !== code) {
    console.error(`STATUS FAIL ${method} ${path}: got ${res.status} want ${code}`);
    failed++;
  }
}

const tg = await fetch(BASE + "/api/telegram/webhook", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: "{}",
});
if (tg.status !== 403) {
  console.error(`STATUS FAIL POST /api/telegram/webhook: got ${tg.status} want 403`);
  failed++;
}

process.exit(failed ? 1 : 0);