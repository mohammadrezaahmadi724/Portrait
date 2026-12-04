import { NextResponse } from "next/server";
import { ilike, or } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { users } from "../../../../../db/schema";
import { guardPanelApi } from "../../../../../lib/panel/api-access";

export async function GET(request: Request) {
  const guard = await guardPanelApi("customers_staff");
  if ("error" in guard) {
    return guard.error;
  }
  const { user } = guard;
  if (user.role !== "admin" && user.role !== "staff") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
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