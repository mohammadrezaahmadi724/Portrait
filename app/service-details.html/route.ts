import { buildStyleOneHtmlBuffer } from "../../lib/build-style-one-html.ts";

export function GET() {
  const body = buildStyleOneHtmlBuffer("service-details");
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
