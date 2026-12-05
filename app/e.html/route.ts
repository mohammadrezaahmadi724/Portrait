import { NextResponse } from "next/server";

export function GET() {
  return new NextResponse("gone", { status: 410 });
}