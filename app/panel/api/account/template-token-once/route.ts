import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../../../db/client";
import { getPanelUser } from "../../../../../lib/panel/auth-context";
import { decryptTemplateActivationCiphertext } from "../../../../../lib/tokens/template-token-crypto";
import { isModuleEnabled } from "../../../../../lib/modules/registry";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const HOST_RE =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

export async function POST(request: Request) {
  if (!(await isModuleEnabled("template_activation_token"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const user = await getPanelUser();
  if (!user || user.role !== "customer") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const body = (await request.json().catch(() => null)) as {
    id?: string;
    domain?: string;
  } | null;
  const tokenId = body?.id?.trim();
  if (!tokenId || !UUID_RE.test(tokenId)) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }
  const domain = body?.domain?.trim().toLowerCase();
  if (domain && !HOST_RE.test(domain)) {
    return NextResponse.json({ error: "invalid domain" }, { status: 400 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "no db" }, { status: 503 });
  }
  try {
    const result = await db.transaction(async (tx) => {
      const locked = await tx.execute(sql`
        SELECT t.id, t.token_ciphertext, t.domain
        FROM template_activation_tokens t
        INNER JOIN shop_order_items oi ON oi.id = t.order_item_id
        INNER JOIN shop_orders o ON o.id = oi.order_id
        WHERE t.id = ${tokenId}
          AND o.user_id = ${user.id}
          AND t.token_ciphertext IS NOT NULL
          AND t.plain_shown_at IS NULL
        FOR UPDATE OF t
      `);
      const row = (locked as unknown as {
        id: string;
        token_ciphertext: string;
        domain: string;
      }[])[0];
      if (!row?.token_ciphertext) return { kind: "empty" as const };
      if (domain && row.domain && domain !== row.domain.toLowerCase()) {
        throw new Error("domain mismatch");
      }
      let plain: string;
      try {
        plain = decryptTemplateActivationCiphertext(row.token_ciphertext);
      } catch {
        throw new Error("decrypt failed");
      }
      const updated = await tx.execute(sql`
        UPDATE template_activation_tokens
        SET plain_shown_at = now(), token_ciphertext = NULL
        WHERE id = ${tokenId} AND plain_shown_at IS NULL
      `);
      return { kind: "ok" as const, plain };
    });
    if (result.kind === "empty") {
      return NextResponse.json(
        { token: null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { token: result.plain },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : "error";
    if (msg === "domain mismatch") {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    if (msg === "decrypt failed") {
      return NextResponse.json({ error: msg }, { status: 503 });
    }
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}