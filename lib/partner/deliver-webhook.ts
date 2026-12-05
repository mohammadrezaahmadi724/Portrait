import { signPartnerWebhook } from "./webhook-outbound";

export async function deliverPartnerWebhook(input: {
  url: string;
  secret: string;
  event: string;
  payload: unknown;
  attempt: number;
}) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = JSON.stringify({
    event: input.event,
    payload: input.payload,
    timestamp,
  });
  const signature = signPartnerWebhook(body, input.secret, timestamp);
  const backoffMs = Math.min(60_000, 1000 * 2 ** input.attempt);
  await new Promise((r) => setTimeout(r, backoffMs));
  const res = await fetch(input.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Portrait-Signature": signature,
      "X-Portrait-Timestamp": timestamp,
    },
    body,
    signal: AbortSignal.timeout(20_000),
  });
  return { ok: res.ok, status: res.status };
}