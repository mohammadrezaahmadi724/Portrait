import { NextResponse } from "next/server";
import { getPanelUser } from "./auth-context";
import { isModuleEnabled } from "../modules/registry";

type PanelUser = NonNullable<Awaited<ReturnType<typeof getPanelUser>>>;

export async function guardPanelApi(
  moduleKey: string
): Promise<{ user: PanelUser } | { error: NextResponse }> {
  const user = await getPanelUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: "unauthorized" }, { status: 401 }),
    };
  }
  if (user.role === "customer") {
    return {
      error: NextResponse.json({ error: "forbidden" }, { status: 403 }),
    };
  }
  if (!(await isModuleEnabled(moduleKey))) {
    return {
      error: NextResponse.json({ error: "module disabled" }, { status: 403 }),
    };
  }
  return { user };
}