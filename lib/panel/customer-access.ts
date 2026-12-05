import { redirect } from "next/navigation";
import { guardPanelPage } from "./page-access";

export async function guardCustomerPortal(moduleKey: string) {
  const user = await guardPanelPage(moduleKey);
  if (user.role !== "customer") {
    redirect("/panel");
  }
  return user;
}

export async function guardCustomerPortalAction(moduleKey: string) {
  const { getPanelUser } = await import("./auth-context");
  const { isModuleEnabled } = await import("../modules/registry");
  if (!(await isModuleEnabled(moduleKey))) throw new Error("module disabled");
  const user = await getPanelUser();
  if (!user || user.role !== "customer") throw new Error("forbidden");
  return user;
}