export type PanelRole = "admin" | "staff" | "operator";

export type AccessAction =
  | "store_admin"
  | "queue_admin"
  | "reports"
  | "manual_fulfillment"
  | "audit_export"
  | "zarinpal_reverse";

/** مرکزی — actionها باید از canPanelAction استفاده کنند */
const MATRIX: Record<AccessAction, PanelRole[]> = {
  store_admin: ["admin", "staff"],
  queue_admin: ["admin", "staff"],
  reports: ["admin", "staff"],
  manual_fulfillment: ["admin", "operator"],
  audit_export: ["admin"],
  zarinpal_reverse: ["admin"],
};

export function canPanelAction(role: string | null | undefined, action: AccessAction): boolean {
  if (!role) return false;
  const allowed = MATRIX[action];
  return allowed.includes(role as PanelRole);
}