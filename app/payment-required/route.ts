import { NextResponse } from "next/server";

export async function GET() {
  return new NextResponse("Payment Required", {
    status: 402,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}