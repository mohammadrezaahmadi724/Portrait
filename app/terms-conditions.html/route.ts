import fs from "fs";
import path from "path";

export function GET() {
  const body = fs.readFileSync(path.join(process.cwd(), "page-source", "terms-conditions.html"));
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}