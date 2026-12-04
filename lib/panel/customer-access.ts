import { redirect } from "next/navigation";
import { guardPanelPage } from "./page-access";

export async function guardCustomerPortal(moduleKey: string) {
  const user = await guardPanelPage(moduleKey);
  if (user.role !== "customer") {
    redirect("/panel");
  }
  return user;
}