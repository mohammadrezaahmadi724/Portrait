import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPanelUser } from "../../../../../lib/panel/auth-context";

const ONE_TIME_COOKIE = "portrait_admin_token_once";

export async function GET() {
  const user = await getPanelUser();
  if (!user || user.role !== "admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const jar = await cookies();
  const token = jar.get(ONE_TIME_COOKIE)?.value ?? null;
  if (token) {
    jar.delete(ONE_TIME_COOKIE);
  }
  if (!token) {
    return NextResponse.json({ token: null });
  }
  return NextResponse.json({ token });
}