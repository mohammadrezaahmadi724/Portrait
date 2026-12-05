export function marketingCampaignCanStart(env: NodeJS.ProcessEnv = process.env): {
  ok: boolean;
  reason?: string;
} {
  if (!env.EMAIL_UNSUBSCRIBE_HMAC_KEY?.trim()) {
    return { ok: false, reason: "missing EMAIL_UNSUBSCRIBE_HMAC_KEY" };
  }
  return { ok: true };
}