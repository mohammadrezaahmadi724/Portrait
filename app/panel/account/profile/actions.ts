"use server";

import { redirect } from "next/navigation";
import { createTelegramLinkCode } from "../../../../lib/telegram/link-code";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function redirectTelegramDeepLink() {
  if (!(await isModuleEnabled("messenger_bots"))) {
    throw new Error("module disabled");
  }
  const user = await guardCustomerPortal("customer_portal");
  const code = await createTelegramLinkCode(user.id);
  const bot = process.env.TELEGRAM_BOT_USERNAME?.trim();
  if (!bot) {
    throw new Error("TELEGRAM_BOT_USERNAME not set");
  }
  redirect(`https://t.me/${bot}?start=${code}`);
}