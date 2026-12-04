import { NextResponse } from "next/server";
import { ilike, or } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { users } from "../../../../../db/schema";
import { getPanelUser } from "../../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../../lib/modules/registry";

export async function GET(request: Request) {
  if (!(await isModuleEnabled("customers_staff"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const user = await getPanelUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ users: [] });
  }
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  if (q.length < 2) {
    return NextResponse.json({ users: [] });
  }
  const pattern = `%${q}%`;
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      role: users.role,
    })
    .from(users)
    .where(
      or(ilike(users.email, pattern), ilike(users.displayName, pattern))
    )
    .limit(20);
  return NextResponse.json({ users: rows });
}