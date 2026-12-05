import { getDb } from "../../db/client";
import { panelUserNotifications } from "../../db/schema";

export async function notifyPanelUser(input: {
  userId: string;
  kind: string;
  title: string;
  body: string;
}) {
  const db = getDb();
  if (!db) return;
  await db.insert(panelUserNotifications).values({
    userId: input.userId,
    kind: input.kind,
    title: input.title,
    body: input.body,
  });
}