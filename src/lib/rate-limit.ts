/**
 * Prosty rate limiter in-memory (sliding window).
 * Wystarczający dla pojedynczej instancji; na produkcji wieloinstancyjnej
 * podmień implementację na Redis/Upstash zachowując ten interfejs.
 */

type RateLimitResult = {
  ok: boolean;
  /** ile ms do zwolnienia okna — do nagłówka Retry-After */
  retryAfterMs: number;
};

const buckets = new Map<string, number[]>();

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);

  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfterMs: windowMs - (now - hits[0]) };
  }

  hits.push(now);
  buckets.set(key, hits);

  // prosta higiena pamięci
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) {
      if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }

  return { ok: true, retryAfterMs: 0 };
}

/** Adres IP klienta z nagłówków (za proxy/Vercel: pierwszy z X-Forwarded-For). */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}
