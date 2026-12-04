"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { userApiTokenRequests } from "../../../../db/schema";
import { requireStaffOrAdmin } from "../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { approveUserApiTokenRequest } from "../../../../lib/tokens/user-api";

const ONE_TIME_COOKIE = "portrait_admin_token_once";

export async function approveTokenRequest(formData: FormData) {
  if (!(await isModuleEnabled("partner_api"))) throw new Error("module disabled");
  const admin = await requireStaffOrAdmin();
  if (admin.role !== "admin") throw new Error("admin required");
  const id = String(formData.get("id"));
  const db = getDb();
  if (!db) throw new Error("no db");
  const pending = await db
    .select()
    .from(userApiTokenRequests)
    .where(
      and(eq(userApiTokenRequests.id, id), eq(userApiTokenRequests.status, "pending"))
    )
    .limit(1);
  if (!pending[0]) throw new Error("not pending");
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
      path: "/panel/api/partner/one-time-token",
      maxAge: 60,
    });
  }
  revalidatePath("/panel/partner");
}
