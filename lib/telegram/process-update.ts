import { and, asc, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopProducts } from "../../db/schema";
import { resolveBotLinkedUserId } from "../bots/resolve-user";
import { createOrderIdempotent } from "../store/order-engine";
import { telegramApiCall } from "./api";
import { consumeTelegramLinkCode } from "./link-code";
import { getSiteUrl } from "../site-url";
import { checkIpRateLimit } from "../rate-limit/ip-bucket";

type TelegramUpdate = {
  update_id: number;
  message?: {
    message_id: number;
    from?: { id: number };
    text?: string;
    chat: { id: number };
  };
  callback_query?: {
    id: string;
    from: { id: number };
    data?: string;
    message?: { chat: { id: number }; message_id: number };
  };
};

export async function processTelegramUpdateJob(payload: { update?: unknown }) {
  const update = payload.update as TelegramUpdate | undefined;
  if (!update) return;

  if (update.message?.text === "/start") {
    await telegramApiCall("sendMessage", {
      chat_id: update.message.chat.id,
      text: "برای اتصال حساب، از پنل کاربری لینک «اتصال تلگرام» را بگیرید و با /start <کد> بزنید. برای خرید /shop",
    });
    return;
  }

  if (update.message?.text?.startsWith("/start ")) {
    const code = update.message.text.slice("/start ".length).trim();
    const fromId = String(update.message.from?.id ?? "");
    if (code && fromId) {
      const userId = await consumeTelegramLinkCode(code, fromId);
      await telegramApiCall("sendMessage", {
        chat_id: update.message.chat.id,
        text: userId
          ? "حساب متصل شد. برای سفارش /shop را بزنید."
          : "کد نامعتبر یا منقضی شده است.",
      });
    }
    return;
  }

  if (update.message?.text === "/shop") {
    await sendProductKeyboard(update.message.chat.id);
    return;
  }

  if (update.callback_query?.data?.startsWith("order:")) {
    const productId = update.callback_query.data.slice("order:".length);
    const externalId = String(update.callback_query.from.id);
    const chatId = update.callback_query.message?.chat.id;
    await telegramApiCall("answerCallbackQuery", {
      callback_query_id: update.callback_query.id,
    });
    const userId = await resolveBotLinkedUserId("telegram", externalId);
    if (!userId) {
      if (chatId != null) {
        await telegramApiCall("sendMessage", {
          chat_id: chatId,
          text: "ابتدا حساب را در سایت وصل کنید.",
        });
      }
      return;
    }
    const allowed = await checkIpRateLimit(`tg-order:${userId}:${productId}`, 3);
    if (!allowed) {
      if (chatId != null) {
        await telegramApiCall("sendMessage", {
          chat_id: chatId,
          text: "تعداد درخواست زیاد است؛ کمی بعد دوباره تلاش کنید.",
        });
      }
      return;
    }
    try {
      const result = await createOrderIdempotent({
        source: "telegram_bot",
        userId,
        lines: [{ productId, quantity: 1 }],
        idempotencyKey: `tg-${userId}-${productId}-${update.update_id}`,
      });
      const payUrl = `${getSiteUrl()}/portrait-shop/pay?orderId=${result.order.id}`;
      if (chatId != null) {
        await telegramApiCall("sendMessage", {
          chat_id: chatId,
          text: `سفارش ثبت شد. پرداخت:\n${payUrl}`,
        });
      }
    } catch {
      if (chatId != null) {
        await telegramApiCall("sendMessage", {
          chat_id: chatId,
          text: "ثبت سفارش ممکن نشد.",
        });
      }
    }
  }
}

async function sendProductKeyboard(chatId: number) {
  const db = getDb();
  if (!db) return;
  const products = await db
    .select()
    .from(shopProducts)
    .where(and(eq(shopProducts.enabled, true)))
    .orderBy(asc(shopProducts.title))
    .limit(20);
  const keyboard = products.map((p) => [
    {
      text: p.title,
      callback_data: `order:${p.id}`,
    },
  ]);
  await telegramApiCall("sendMessage", {
    chat_id: chatId,
    text: "محصول را انتخاب کنید:",
    reply_markup: { inline_keyboard: keyboard },
  });
}