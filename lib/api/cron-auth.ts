export function cronBearerAuthorized(
  request: Request,
  cronSecret: string | undefined
): boolean {
  if (!cronSecret) return false;
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${cronSecret}`;
}