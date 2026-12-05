import { notFound, redirect } from "next/navigation";
import { getPanelUser } from "./auth-context";
import { isModuleEnabled } from "../modules/registry";
import { evaluatePanelPageAccess } from "./page-access-eval";

export async function guardPanelPage(moduleKey: string) {
  const out = await evaluatePanelPageAccess(moduleKey, {
    isModuleEnabled,
    getPanelUser,
  });
  if (!out.ok) {
    if (out.ok === false && out.reason === "module_disabled") notFound();
    if (out.ok === false && out.reason === "unauthenticated") redirect("/panel/login");
    redirect("/panel/account");
  }
  return out.user;
}