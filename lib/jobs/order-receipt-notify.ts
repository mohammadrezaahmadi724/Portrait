import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopOrders, users } from "../../db/schema";
import { enqueueEmailOutbox } from "../email/enqueue-outbox";
import { enqueueSmsAction } from "../sms/enqueue-outbox";
import { getSiteUrl } from "../site-url";
import { isModuleEnabled } from "../modules/registry";

export async function enqueueOrderReceiptNotifications(orderId: string) {
  const db = getDb();
  if (!db) return;
  const [order] = await db.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order?.userId) return;
  const [user] = await db.select().from(users).where(eq(users.id, order.userId)).limit(1);
  if (!user) return;
  const invoiceUrl = `${getSiteUrl()}/panel/account/orders/${orderId}`;
  if (await isModuleEnabled("email_marketing")) {
    await enqueueEmailOutbox({
      kind: "transactional",
      toEmail: user.email,
      subject: "رسید پرداخت",
      bodyText: `پرداخت سفارش ${orderId} ثبت شد. فاکتور: ${invoiceUrl}`,
      idempotencyKey: `email-receipt:${orderId}`,
    });
  }
  const meta = order.metadata as { notifyMobile?: string };
  const mobile = meta.notifyMobile?.trim();
  if (mobile && (await isModuleEnabled("sms"))) {
    await enqueueSmsAction({
      actionKey: "payment_success",
      mobile,
      parameters: { orderId: orderId.slice(0, 8) },
      dedupeKey: `payment_success:${orderId}`,
      transactional: true,
    });
  }
}