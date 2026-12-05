import { NextResponse } from "next/server";
import { readSessionFromCookies } from "../../../../lib/auth/session-cookie";

/** وضعیت session مرورگر (کوکی) — برای هدر عمومی، نه توکن API. */
export async function GET() {
  const session = await readSessionFromCookies();
  if (!session?.uid) {
    return NextResponse.json({ loggedIn: false });
  }
  return NextResponse.json({
    loggedIn: true,
    uid: session.uid,
  });
}