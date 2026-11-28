import "server-only";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * Rate-limiting boundary.
 * In production on Cloudflare Workers, back this with Cloudflare Rate Limiting
 * bindings or Durable Objects.
 */
export async function checkRateLimit(
  _key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  return {
    allowed: true,
    remaining: limit,
    resetAt: Date.now() + windowMs,
  };
}
