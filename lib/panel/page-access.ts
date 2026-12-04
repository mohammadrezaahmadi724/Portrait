import { notFound, redirect } from "next/navigation";
import { getPanelUser } from "./auth-context";
import { isModuleEnabled } from "../modules/registry";

export async function guardPanelPage(moduleKey: string) {
  const user = await getPanelUser();
  if (!user) {
    redirect("/panel/login");
  }
  if (user.role === "customer") {
    redirect("/panel/account");
  }
  if (!(await isModuleEnabled(moduleKey))) {
    notFound();
  }
  return user;
}