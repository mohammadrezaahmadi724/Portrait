"use server";

import { redirect } from "next/navigation";
import { isModuleEnabled } from "../modules/registry";

export async function submitPublicContact(formData: FormData) {
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!subject || !body) {
    redirect("/contact.html?error=invalid");
  }
  if (!(await isModuleEnabled("tickets")) && !(await isModuleEnabled("request_engine"))) {
    redirect("/contact.html?error=disabled");
  }
  // نیازمند تصمیم — endpoint عمومی تیکت/درخواست بدون ورود هنوز تعریف نشده
  redirect("/contact.html?error=نیازمند-بررسی");
}