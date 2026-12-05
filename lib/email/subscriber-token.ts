import { getDb } from "../../db/client";
import { emailSubscribers } from "../../db/schema";
import {
  confirmEmailSubscriberWithDb,
  unsubscribeByTokenHashWithDb,
  type EmailSubscriberDb,
} from "./subscriber-token-ops";

export { unsubscribeByTokenHashWithDb, confirmEmailSubscriberWithDb } from "./subscriber-token-ops";

export async function unsubscribeByTokenHash(rawToken: string) {
  return unsubscribeByTokenHashWithDb(
    getDb() as unknown as EmailSubscriberDb | null,
    emailSubscribers,
    emailSubscribers.unsubscribeTokenHash,
    rawToken
  );
}

export async function confirmEmailSubscriber(rawToken: string) {
  return confirmEmailSubscriberWithDb(
    getDb() as unknown as EmailSubscriberDb | null,
    emailSubscribers,
    emailSubscribers.confirmTokenHash,
    emailSubscribers.confirmExpiresAt,
    emailSubscribers.id,
    rawToken
  );
}