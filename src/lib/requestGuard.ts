import { createHash } from "node:crypto";

export function isSameOrigin(request: Request): boolean {
  try {
    const url = new URL(request.url);
    const host = request.headers.get("host") ?? url.host;
    if (!/^[a-z\d.:[\]-]+$/i.test(host)) return false;
    const expected = new URL(`${url.protocol}//${host}`).origin;
    return request.headers.get("origin") === expected;
  } catch {
    return false;
  }
}

export function isSameSiteGet(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }
  if (request.headers.get("origin")) {
    return isSameOrigin(request);
  }
  return true;
}

export function isJsonContentType(request: Request): boolean {
  return request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
}

export async function readLimitedBody(request: Request, maxBytes: number): Promise<string | null> {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export function createRateLimiter({
  max,
  windowMs,
  maxKeys = 10_000,
}: {
  max: number;
  windowMs: number;
  maxKeys?: number;
}) {
  const buckets = new Map<string, { count: number; expires: number }>();

  return function consume(request: Request): { allowed: boolean; retryAfter: number } {
    const now = Date.now();
    for (const [key, entry] of buckets) {
      if (entry.expires <= now) buckets.delete(key);
    }
    const address =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const key = createHash("sha256").update(address).digest("hex");
    const entry = buckets.get(key);
    if (entry && entry.count >= max) {
      return { allowed: false, retryAfter: Math.max(1, Math.ceil((entry.expires - now) / 1000)) };
    }
    if (!entry && buckets.size >= maxKeys) {
      return { allowed: false, retryAfter: Math.ceil(windowMs / 1000) };
    }
    buckets.set(key, {
      count: (entry?.count || 0) + 1,
      expires: entry?.expires || now + windowMs,
    });
    return { allowed: true, retryAfter: 0 };
  };
}
