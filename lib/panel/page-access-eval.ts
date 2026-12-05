export type PanelAccessUser = {
  id: string;
  role: "admin" | "staff" | "customer";
  email: string;
  displayName: string | null;
};

export type PanelPageAccessDeps = {
  isModuleEnabled: (key: string) => Promise<boolean>;
  getPanelUser: () => Promise<PanelAccessUser | null>;
};

export async function evaluatePanelPageAccess(
  moduleKey: string,
  deps: PanelPageAccessDeps
): Promise<
  | { ok: false; reason: "module_disabled" | "unauthenticated" | "wrong_role" }
  | { ok: true; user: PanelAccessUser }
> {
  if (!(await deps.isModuleEnabled(moduleKey))) {
    return { ok: false, reason: "module_disabled" };
  }
  const user = await deps.getPanelUser();
  if (!user) return { ok: false, reason: "unauthenticated" };
  if (user.role === "customer") return { ok: false, reason: "wrong_role" };
  return { ok: true, user };
}

export async function evaluateCustomerPortalAccess(
  moduleKey: string,
  deps: PanelPageAccessDeps
): Promise<
  | { ok: false; reason: "module_disabled" | "unauthenticated" | "wrong_role" }
  | { ok: true; user: PanelAccessUser }
> {
  if (!(await deps.isModuleEnabled(moduleKey))) {
    return { ok: false, reason: "module_disabled" };
  }
  const user = await deps.getPanelUser();
  if (!user) return { ok: false, reason: "unauthenticated" };
  if (user.role !== "customer") return { ok: false, reason: "wrong_role" };
  return { ok: true, user };
}