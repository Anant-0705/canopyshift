import { DEFAULT_RATE_LIMIT_PER_MIN } from "./constants";

const WINDOW_MS = 60_000;

export class SlidingWindowLimiter {
  private hits = new Map<string, number[]>();
  private maxPerMin: number;

  constructor(maxPerMin = DEFAULT_RATE_LIMIT_PER_MIN) {
    this.maxPerMin = maxPerMin;
  }

  allow(key: string, now = Date.now()): { allowed: boolean; remaining: number; retryAfterSec: number } {
    const recent = (this.hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= this.maxPerMin) {
      const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (now - recent[0])) / 1000));
      this.hits.set(key, recent);
      return { allowed: false, remaining: 0, retryAfterSec };
    }
    recent.push(now);
    this.hits.set(key, recent);
    return { allowed: true, remaining: this.maxPerMin - recent.length, retryAfterSec: 0 };
  }
}

export const planLimiter = new SlidingWindowLimiter();
