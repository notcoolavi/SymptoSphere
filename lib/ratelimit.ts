/**
 * Rate limiting for the API routes.
 * - With UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN set, counts live in Redis, so the limit holds across
 *   every Vercel function instance (fixed window, one INCR per request).
 * - Without them it falls back to per-instance memory. That is fine for a demo but only a best-effort cost guard.
 * No client library is needed: Upstash exposes a plain REST API.
 */
const hits = new Map<string, number[]>();

/** In-memory sliding window. Returns false once `limit` requests happened inside `windowMs`. */
export function allowRequest(key: string, now = Date.now(), limit = 8, windowMs = 3_600_000): boolean {
  const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs);
  if (recent.length >= limit) { hits.set(key, recent); return false; }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const k of hits.keys()) { hits.delete(k); if (hits.size < 4000) break; }
  return true;
}

export const rateLimitBackend = (): "redis" | "memory" =>
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN ? "redis" : "memory";

/** Returns true if the request may proceed. Never throws: if Redis is unreachable it uses the memory limiter. */
export async function rateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const bucket = `ss:${key}:${Math.floor(Date.now() / (windowSec * 1000))}`;
      const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify([["INCR", bucket], ["EXPIRE", bucket, String(windowSec)]]),
        signal: AbortSignal.timeout(1500),
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: unknown }[];
        const n = Number(data?.[0]?.result);
        if (Number.isFinite(n)) return n <= limit;
      }
    } catch { /* fall through to memory */ }
  }
  return allowRequest(key, Date.now(), limit, windowSec * 1000);
}
