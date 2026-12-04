"use server";

import { redirect } from "next/navigation";
import { getDb } from "../../../../db/client";
import { serviceRequests } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import type { ServiceRequestType } from "../../../../lib/store/constants";

export async function submitServiceRequest(formData: FormData) {
  if (!(await isModuleEnabled("request_engine"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const requestType = String(formData.get("requestType")) as ServiceRequestType;
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const contactEmail = String(formData.get("contactEmail") ?? "").trim();
  if (!title || !body) throw new Error("invalid");
  const [row] = await db
    .insert(serviceRequests)
    .values({ requestType, title, body, contactEmail: contactEmail || null })
    .returning({ id: serviceRequests.id });
  redirect(`/panel/account/requests?submitted=${row.id}`);
}