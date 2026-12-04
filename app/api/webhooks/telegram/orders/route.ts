import { NextResponse } from "next/server";
import { createOrderIdempotent } from "../../../../../lib/store/order-engine";
import { orderErrorResponse } from "../../../../../lib/store/order-errors";
import { isModuleEnabled } from "../../../../../lib/modules/registry";
import { parseJsonBody } from "../../../../../lib/http/parse-json";
import { verifyWebhookSecret } from "../../../../../lib/bots/webhook-secret";
import { resolveBotLinkedUserId } from "../../../../../lib/bots/resolve-user";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("messenger_bots"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret?.trim()) {
    return NextResponse.json({ error: "webhook secret not configured" }, { status: 503 });
  }
  const header = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
  if (!verifyWebhookSecret(header, secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{
    productId?: string;
    telegramUserId?: string;
    idempotencyKey?: string;
  }>(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const productId = String(parsed.data.productId ?? "");
  const externalUserId = String(parsed.data.telegramUserId ?? "");
  if (!productId || !externalUserId) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const userId = await resolveBotLinkedUserId("telegram", externalUserId);
  if (!userId) {
    return NextResponse.json({ error: "user_not_linked" }, { status: 403 });
  }

  try {
    const result = await createOrderIdempotent({
      source: "telegram_bot",
      userId,
      lines: [{ productId, quantity: 1 }],
      idempotencyKey: parsed.data.idempotencyKey
        ? String(parsed.data.idempotencyKey)
        : undefined,
    });
    return NextResponse.json({ orderId: result.order.id, created: result.created });
  } catch (e) {
    const { status, body } = orderErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}