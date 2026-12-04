import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "deprecated; use POST /api/telegram/webhook" },
    { status: 410 }
  );
}