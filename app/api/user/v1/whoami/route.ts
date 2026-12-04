import { NextResponse } from "next/server";
import { authenticateUserApiToken } from "../../../../../lib/tokens/user-api-auth";

export async function GET(request: Request) {
  const auth = await authenticateUserApiToken(request.headers.get("authorization"));
  if (!("userId" in auth)) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const scope = auth.capabilities.scope;
  if (scope !== "user_api") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  return NextResponse.json({ userId: auth.userId, capabilities: auth.capabilities });
}