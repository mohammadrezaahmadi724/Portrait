"use server";

import { revalidatePath } from "next/cache";
import { getPanelUser, requireStaffOrAdmin } from "../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { approveUserApiTokenRequest } from "../../../../lib/tokens/user-api";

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
  console.info("[portrait] user API token shown once — store securely:", result.plainToken);
  revalidatePath("/panel/partner");
}