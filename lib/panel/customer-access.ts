import { notFound, redirect } from "next/navigation";
import { getPanelUser } from "./auth-context";
import { isModuleEnabled } from "../modules/registry";
import { evaluateCustomerPortalAccess } from "./page-access-eval";

export async function guardCustomerPortal(moduleKey: string) {
  const out = await evaluateCustomerPortalAccess(moduleKey, {
    isModuleEnabled,
    getPanelUser,
  });
  if (!out.ok) {
    if (out.ok === false && out.reason === "module_disabled") notFound();
    if (out.ok === false && out.reason === "unauthenticated") redirect("/panel/login");
    redirect("/panel");
  }
  return out.user;
}

export async function guardCustomerPortalAction(moduleKey: string) {
  const { getPanelUser } = await import("./auth-context");
  const { isModuleEnabled } = await import("../modules/registry");
  if (!(await isModuleEnabled(moduleKey))) throw new Error("module disabled");
  const user = await getPanelUser();
  if (!user || user.role !== "customer") throw new Error("forbidden");
  return user;
}