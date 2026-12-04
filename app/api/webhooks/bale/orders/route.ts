import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "نیازمند بررسی — مستند رسمی بله خوانده نشده" },
    { status: 501 }
  );
}