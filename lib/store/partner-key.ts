export function resolveOrderPartnerKey(partnerId?: string | null): string {
  return partnerId?.trim() ? partnerId.trim() : "";
}