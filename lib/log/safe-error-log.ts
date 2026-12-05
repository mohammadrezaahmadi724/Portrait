export function safeErrorForLog(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  return raw
    .replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[database-url]")
    .replace(/smtp[s]?:\/\/[^\s]+/gi, "[smtp-url]")
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, "[bearer]")
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[email]")
    .replace(/\+98\d{10}/g, "[mobile]")
    .replace(/\b09\d{9}\b/g, "[mobile]")
    .replace(/\b[A-Fa-f0-9]{32,}\b/g, "[token]")
    .slice(0, 500);
}

export function logServerError(scope: string, err: unknown): void {
  console.error(`[portrait] ${scope}: ${safeErrorForLog(err)}`);
}

export function logServerWarn(scope: string, message: string): void {
  console.warn(`[portrait] ${scope}: ${message.slice(0, 500)}`);
}

/** برای ذخیره در ستون last_error بدون نشت secret */
export function safeErrorForStorage(err: unknown): string {
  return safeErrorForLog(err);
}