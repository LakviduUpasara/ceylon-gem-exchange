import "server-only";

/**
 * Cloudflare Turnstile verification and Workers integration boundary.
 */
export async function verifyTurnstileToken(token: string): Promise<boolean> {
  // To be wired to https://challenges.cloudflare.com/turnstile/v0/siteverify
  return Boolean(token) && false;
}
