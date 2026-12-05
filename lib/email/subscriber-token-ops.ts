import { createHash } from "crypto";
import { eq } from "drizzle-orm";

export type EmailSubscriberDb = {
  update: (table: unknown) => {
    set: (values: Record<string, unknown>) => {
      where: (cond: unknown) => {
        returning: (cols: unknown) => Promise<{ id: string }[]>;
      };
    };
  };
};

export async function unsubscribeByTokenHashWithDb(
  db: EmailSubscriberDb | null,
  subscribersTable: unknown,
  unsubscribeHashColumn: unknown,
  rawToken: string
) {
  const hash = createHash("sha256").update(rawToken).digest("hex");
  if (!db) return { ok: false as const, status: 503 as const };
  await db
    .update(subscribersTable)
    .set({ status: "unsubscribed" })
    .where(eq(unsubscribeHashColumn as never, hash));
  return { ok: true as const };
}

export async function confirmEmailSubscriberWithDb(
  db: EmailSubscriberDb | null,
  subscribersTable: unknown,
  confirmHashColumn: unknown,
  idColumn: unknown,
  rawToken: string
) {
  const hash = createHash("sha256").update(rawToken).digest("hex");
  if (!db) return { ok: false as const, status: 503 as const };
  const rows = await db
    .update(subscribersTable)
    .set({
      status: "confirmed",
      confirmTokenHash: null,
      consentedAt: new Date(),
    })
    .where(eq(confirmHashColumn as never, hash))
    .returning({ id: idColumn });
  if (!rows.length) return { ok: false as const, status: 404 as const };
  return { ok: true as const };
}