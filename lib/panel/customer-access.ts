import { notFound, redirect } from "next/navigation";
import { getPanelUser } from "./auth-context";
import { isModuleEnabled } from "../modules/registry";

export async function guardCustomerPortal(moduleKey: string) {
  if (!(await isModuleEnabled(moduleKey))) {
    notFound();
  }
  const user = await getPanelUser();
  if (!user) {
    redirect("/panel/login");
  }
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