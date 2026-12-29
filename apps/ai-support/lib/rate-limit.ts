// Sliding-window limits for the public demo chat. Kept in memory, so they are
// per server process and reset on restart.

const WINDOW_MS = 10 * 60 * 1000;
export const MAX_MESSAGES_PER_VISITOR = 10;
export const MAX_GEMINI_CALLS = 100;
const MAX_TRACKED_VISITORS = 10_000;

/** Returns true when `key` has used up its allowance; otherwise counts a use. */
export function createRateLimiter(
  maxRequests: number,
  windowMs = WINDOW_MS,
  now: () => number = () => performance.now(),
) {
  const requestLog = new Map<string, number[]>();

  return function isRateLimited(key: string): boolean {
    const current = now();
    const recent = (requestLog.get(key) ?? []).filter(
      (timestamp) => current - timestamp < windowMs,
    );

    if (recent.length >= maxRequests) {
      requestLog.set(key, recent);
      return true;
    }

    recent.push(current);
    requestLog.set(key, recent);

    // Drop visitors whose window has passed so the map cannot grow forever.
    if (requestLog.size > MAX_TRACKED_VISITORS) {
      for (const [visitor, timestamps] of requestLog) {
        if (timestamps.every((timestamp) => current - timestamp >= windowMs)) {
          requestLog.delete(visitor);
        }
      }
    }

    return false;
  };
}

export function getClientIp(forwardedFor: string | null): string {
  return forwardedFor?.split(",")[0]?.trim() || "unknown";
}
