export async function parseJsonBody<T extends Record<string, unknown>>(
  request: Request
): Promise<{ ok: true; data: T } | { ok: false; status: 400 }> {
  try {
    const data = (await request.json()) as T;
    if (!data || typeof data !== "object") {
      return { ok: false, status: 400 };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, status: 400 };
  }
}