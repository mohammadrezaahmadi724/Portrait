import { NextResponse } from "next/server";
import { cronBearerAuthorized } from "../../../../lib/api/cron-auth";
import { afterSiteSettingsSaved } from "../../../../lib/site-settings/load-contact";

export async function POST(request: Request) {
  if (!cronBearerAuthorized(request, process.env.CRON_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  await afterSiteSettingsSaved();
  return NextResponse.json({ ok: true });
}