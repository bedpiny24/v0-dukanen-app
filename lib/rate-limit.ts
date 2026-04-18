/**
 * Client-side rate limiting utility
 * Prevents excessive API calls and protects against spam
 */

interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

class RateLimiter {
  private attempts: Map<string, number[]> = new Map()
  private config: RateLimitConfig

  constructor(config: RateLimitConfig = { maxRequests: 5, windowMs: 60000 }) {
    this.config = config
  }

  /**
   * Check if an action is allowed
   */
  isAllowed(key: string = "global"): boolean {
    const now = Date.now()
    const attempts = this.attempts.get(key) || []

    // Remove old attempts outside the window
    const validAttempts = attempts.filter((time) => now - time < this.config.windowMs)

    if (validAttempts.length >= this.config.maxRequests) {
      return false
    }

    // Record this attempt
    validAttempts.push(now)
    this.attempts.set(key, validAttempts)
    return true
  }

  /**
   * Get remaining attempts
   */
  getRemaining(key: string = "global"): number {
    const now = Date.now()
    const attempts = this.attempts.get(key) || []
    const validAttempts = attempts.filter((time) => now - time < this.config.windowMs)
    return Math.max(0, this.config.maxRequests - validAttempts.length)
  }

  /**
   * Reset rate limit for a key
   */
  reset(key: string = "global"): void {
    this.attempts.delete(key)
  }

  /**
   * Reset all rate limits
   */
  resetAll(): void {
    this.attempts.clear()
  }
}

// Create rate limiters for different use cases
export const apiLimiter = new RateLimiter({ maxRequests: 10, windowMs: 60000 }) // 10 per minute
export const loginLimiter = new RateLimiter({ maxRequests: 5, windowMs: 300000 }) // 5 per 5 minutes
export const uploadLimiter = new RateLimiter({ maxRequests: 3, windowMs: 300000 }) // 3 per  5 minutes
export const searchLimiter = new RateLimiter({ maxRequests: 20, windowMs: 60000 }) // 20 per minute

/**
 * Hook for rate limiting
 */
export function useRateLimit(limiter: RateLimiter, key?: string) {
  return {
    isAllowed: () => limiter.isAllowed(key),
    getRemaining: () => limiter.getRemaining(key),
    reset: () => limiter.reset(key),
  }
}
