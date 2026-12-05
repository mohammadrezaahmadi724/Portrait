import { eq } from "drizzle-orm";
import { getDb, type PortraitDbTx } from "../../db/client";
import { shopOrders, users } from "../../db/schema";
import { enqueueEmailOutboxInTx, enqueueEmailOutbox } from "../email/enqueue-outbox";
import { getSiteUrl } from "../site-url";
import { isModuleEnabled } from "../modules/registry";

export async function enqueueOrderReceiptNotificationsInTx(
  tx: PortraitDbTx,
  orderId: string
): Promise<boolean> {
  const [order] = await tx.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order?.userId) return false;
  const [user] = await tx.select().from(users).where(eq(users.id, order.userId)).limit(1);
  if (!user?.email) return false;
  const invoiceUrl = `${getSiteUrl()}/panel/account/orders/${orderId}`;
  if (!(await isModuleEnabled("email_transactional"))) return false;
  await enqueueEmailOutboxInTx(tx, {
    kind: "transactional",
    toEmail: user.email,
    subject: "رسید پرداخت",
    bodyText: `پرداخت سفارش ${orderId} ثبت شد. فاکتور: ${invoiceUrl}`,
    idempotencyKey: `email-receipt:${orderId}`,
  });
  return true;
}

/** رسید پیامک فقط پس از مرکز ترجیحات و فیلد موبایل پروفایل — فعلاً enqueue نمی‌شود */
export async function enqueueOrderReceiptNotifications(orderId: string) {
  const db = getDb();
  if (!db) return;
  const [order] = await db.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order?.userId) return;
  const [user] = await db.select().from(users).where(eq(users.id, order.userId)).limit(1);
  if (!user?.email) return;
  const invoiceUrl = `${getSiteUrl()}/panel/account/orders/${orderId}`;
  if (!(await isModuleEnabled("email_transactional"))) return;
  await enqueueEmailOutbox({
    kind: "transactional",
    toEmail: user.email,
    subject: "رسید پرداخت",
    bodyText: `پرداخت سفارش ${orderId} ثبت شد. فاکتور: ${invoiceUrl}`,
    idempotencyKey: `email-receipt:${orderId}`,
  });
}