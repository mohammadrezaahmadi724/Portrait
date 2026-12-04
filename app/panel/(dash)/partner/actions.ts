"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireStaffOrAdmin } from "../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { approveUserApiTokenRequest } from "../../../../lib/tokens/user-api";

const ONE_TIME_COOKIE = "portrait_admin_token_once";

export async function approveTokenRequest(formData: FormData) {
  if (!(await isModuleEnabled("partner_api"))) throw new Error("module disabled");
  const admin = await requireStaffOrAdmin();
  if (admin.role !== "admin") throw new Error("admin required");
  const id = String(formData.get("id"));
  const result = await approveUserApiTokenRequest({
    requestId: id,
    adminUserId: admin.id,
    capabilities: { scope: "user_api" },
  });
  if (result.error) throw new Error(result.error);
  if (result.plainToken) {
    const jar = await cookies();
    jar.set(ONE_TIME_COOKIE, result.plainToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/panel/partner",
      maxAge: 60,
    });
  }
  revalidatePath("/panel/partner");
}

export async function readAndClearOneTimeToken(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(ONE_TIME_COOKIE)?.value ?? null;
  if (token) {
    jar.delete(ONE_TIME_COOKIE);
  }
  return token;
}