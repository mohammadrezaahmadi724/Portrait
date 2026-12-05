"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "../../../../db/client";
import { serviceRequests } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { REQUEST_TYPES, type ServiceRequestType } from "../../../../lib/store/constants";
import { getPanelUser } from "../../../../lib/panel/auth-context";
import {
  checkIpRateLimit,
  checkScopedRateLimit,
  checkUserRateLimit,
} from "../../../../lib/rate-limit/ip-bucket";
import { isTrustProxyEnabled } from "../../../../lib/http/client-ip";
import { createHash } from "crypto";
import { readSessionFromCookies } from "../../../../lib/auth/session-cookie";

export async function submitServiceRequest(formData: FormData) {
  if (!(await isModuleEnabled("request_engine"))) {
    throw new Error("module disabled");
  }
  const user = await getPanelUser();
  if (user) {
    if (!(await checkUserRateLimit(user.id, "service_request", 20))) {
      throw new Error("rate limit");
    }
  } else {
    const session = await readSessionFromCookies();
    const email = String(formData.get("contactEmail") ?? "").trim().toLowerCase();
    const scope = session
      ? `sid:${session.sid}`
      : email
        ? `email:${createHash("sha256").update(email).digest("hex").slice(0, 24)}`
        : `anon:${createHash("sha256").update(String(formData.get("title"))).digest("hex").slice(0, 16)}`;
    if (!(await checkScopedRateLimit(scope, "service_request", 10))) {
      throw new Error("rate limit");
    }
  }
  if (isTrustProxyEnabled()) {
    const h = await headers();
    const { clientIpFromHeaders } = await import("../../../../lib/http/client-ip");
    const ip = clientIpFromHeaders(h);
    if (!(await checkIpRateLimit(`service_request_ip:${ip}`, 20))) {
      throw new Error("rate limit");
    }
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