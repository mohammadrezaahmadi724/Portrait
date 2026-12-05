"use server";

import { createHash } from "crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "../../db/client";
import { contactMessages } from "../../db/schema";
import { validateAltchaForForm } from "../captcha/form-gate";
import { clientIpFromHeaders } from "../http/client-ip";
import { isModuleEnabled } from "../modules/registry";
import { checkIpRateLimit, checkScopedRateLimit } from "../rate-limit/ip-bucket";
import { parseContactFormInput, validateContactForm } from "./validate";

const MIN_FILL_MS = 2500;

function maskIp(ip: string): string {
  if (ip.includes(".")) {
    const p = ip.split(".");
    if (p.length === 4) return `${p[0]}.${p[1]}.***.***`;
  }
  return ip.slice(0, 8) + "***";
}

function shortUserAgent(ua: string): string {
  return ua.trim().slice(0, 160);
}

function destinationKey(input: { email: string; mobile: string }): string {
  const e = input.email.trim().toLowerCase();
  const m = input.mobile.replace(/\D/g, "");
  return createHash("sha256").update(`${e}|${m}`).digest("hex").slice(0, 24);
}

export async function submitContactFormAction(formData: FormData) {
  if (!(await isModuleEnabled("contact_form"))) {
    redirect("/contact.html?error=disabled");
  }

  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot) {
    redirect("/contact.html?sent=1");
  }

  const startedAt = Number(formData.get("_formStartedAt") ?? 0);
  if (startedAt > 0 && Date.now() - startedAt < MIN_FILL_MS) {
    redirect("/contact.html?error=fast");
  }

  const captcha = await validateAltchaForForm("contact_form", String(formData.get("altcha") ?? ""));
  if (!captcha.ok) {
    redirect("/contact.html?error=captcha");
  }

  const input = parseContactFormInput(formData);
  const v = validateContactForm(input);
  if (v.ok === false) {
    redirect(`/contact.html?error=${v.code}`);
  }

  const h = await headers();
  const ip = clientIpFromHeaders(h);
  const destKey = destinationKey(input);
  const destAllowed = await checkScopedRateLimit(destKey, "contact_form_dest", 10);
  const ipAllowed = await checkIpRateLimit(ip, 30);
  if (!destAllowed || !ipAllowed) {
    redirect("/contact.html?error=rate");
  }

  const db = getDb();
  if (!db) redirect("/contact.html?error=db");

  const ua = shortUserAgent(h.get("user-agent") ?? "");

  await db.insert(contactMessages).values({
    name: input.name,
    email: input.email || null,
    mobile: input.mobile || null,
    subject: input.subject,
    body: input.body,
    status: "new",
    ipMasked: maskIp(ip),
    userAgentShort: ua,
  });

  redirect("/contact.html?sent=1");
}