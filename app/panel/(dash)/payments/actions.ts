"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { shopPayments } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { requirePanelAction } from "../../../../lib/panel/require-panel-action";
import { reverseZarinpalPayment } from "../../../../lib/payments/zarinpal-reverse";

export async function adminReverseZarinpalPayment(formData: FormData) {
  if (!(await isModuleEnabled("zarinpal_reverse"))) throw new Error("module disabled");
  const admin = await requirePanelAction("zarinpal_reverse");
  const paymentId = String(formData.get("paymentId") ?? "").trim();
  const confirmToken = String(formData.get("confirmPaymentId") ?? "").trim();
  if (!paymentId || confirmToken !== paymentId) throw new Error("confirm mismatch");
  const out = await reverseZarinpalPayment({
    paymentId,
    adminUserId: admin.id,
    confirmToken,
  });
  if (!out.ok) throw new Error(out.message);
  revalidatePath("/panel/payments");
}