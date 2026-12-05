import {
  canPanelAction,
  type AccessAction,
} from "../auth/access-matrix";
import { getPanelUser } from "./auth-context";

export async function requirePanelAction(action: AccessAction) {
  const user = await getPanelUser();
  if (!user || !canPanelAction(user.role, action)) {
    throw new Error("forbidden");
  }
  return user;
}