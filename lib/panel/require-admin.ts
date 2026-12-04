import { redirect } from "next/navigation";
import { getPanelUser } from "./auth-context";

export async function requireAdminUser() {
  const user = await getPanelUser();
  if (!user) redirect("/panel/login");
  if (user.role !== "admin") redirect("/panel");
  return user;
}