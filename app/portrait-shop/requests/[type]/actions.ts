"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "../../../../db/client";
import { serviceRequests } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { REQUEST_TYPES, type ServiceRequestType } from "../../../../lib/store/constants";
import { getPanelUser } from "../../../../lib/panel/auth-context";
import { checkIpRateLimit } from "../../../../lib/rate-limit/ip-bucket";

export async function submitServiceRequest(formData: FormData) {
  if (!(await isModuleEnabled("request_engine"))) {
    throw new Error("module disabled");
  }
  const h = await headers();
  const { clientIpFromHeaders } = await import("../../../../lib/http/client-ip");
  const ip = clientIpFromHeaders(h);
  const bucket = `service_request:${ip}:${new Date().toISOString().slice(0, 13)}`;
  if (!(await checkIpRateLimit(bucket, 20))) {
    throw new Error("rate limit");
  }

  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const requestType = String(formData.get("requestType"));
  if (!REQUEST_TYPES.includes(requestType as ServiceRequestType)) {
    throw new Error("invalid type");
  }
  const title = String(formData.get("title") ?? "").trim().slice(0, 200);
  const body = String(formData.get("body") ?? "").trim().slice(0, 8000);
  const contactEmail = String(formData.get("contactEmail") ?? "").trim().slice(0, 320);
  if (!title || !body) throw new Error("invalid");
  const user = await getPanelUser();
  const [row] = await db
    .insert(serviceRequests)
    .values({
      requestType,
      title,
      body,
      contactEmail: contactEmail || null,
      userId: user?.role === "customer" ? user.id : null,
    })
    .returning({ id: serviceRequests.id });
  redirect(`/panel/account/requests?submitted=${row.id}`);
}