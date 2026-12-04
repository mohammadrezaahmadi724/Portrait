"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { userApiTokenRequests } from "../../../../db/schema";
import { getPanelUser } from "../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function requestApiToken() {
  if (!(await isModuleEnabled("partner_api"))) {
    throw new Error("module disabled");
  }
  const user = await getPanelUser();
  if (!user || user.role !== "customer") {
    throw new Error("forbidden");
  }
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  await db.insert(userApiTokenRequests).values({
    userId: user.id,
    status: "pending",
  });
  revalidatePath("/panel/account/tokens");
}