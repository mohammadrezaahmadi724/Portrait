import { notFound, redirect } from "next/navigation";
import { getPanelUser } from "./auth-context";
import { isModuleEnabled } from "../modules/registry";

export async function guardPanelPage(moduleKey: string) {
  if (!(await isModuleEnabled(moduleKey))) {
    notFound();
  }
  const user = await getPanelUser();
  if (!user) {
    redirect("/panel/login");
  }
  if (user.role === "customer") {
    redirect("/panel/account");
  }
  return user;
}