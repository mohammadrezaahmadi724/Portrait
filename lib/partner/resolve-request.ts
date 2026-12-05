import { authenticatePartner } from "./auth";

export async function resolvePartnerFromRequest(request: Request) {
  const auth = await authenticatePartner(request.headers.get("authorization"));
  if ("error" in auth) return null;
  return auth.partner;
}