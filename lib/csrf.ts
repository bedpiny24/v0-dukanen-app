/**
 * CSRF Token Middleware
 * 
 * Setup instructions:
 * 1. Install: npm install csrf
 * 2. Add middleware to Next.js config
 * 3. Update API routes to validate tokens
 */

import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"

// CSRF token storage (in production, use session/cookie storage)
const csrfTokens = new Map<string, { token: string; expires: number }>()

/**
 * Generate a new CSRF token
 */
export function generateCSRFToken(): string {
  const token = crypto.randomBytes(32).toString("hex")
  const sessionId = crypto.randomBytes(16).toString("hex")

  csrfTokens.set(sessionId, {
    token,
    expires: Date.now() + 3600000, // 1 hour
  })

  return token
}

/**
 * Verify CSRF token
 */
export function verifyCSRFToken(token: string, sessionId: string): boolean {
  const tokenData = csrfTokens.get(sessionId)

  if (!tokenData) {
    return false
  }

  // Check if token expired
  if (tokenData.expires < Date.now()) {
    csrfTokens.delete(sessionId)
    return false
  }

  // Verify token matches
  const isValid = crypto.timingSafeEqual(Buffer.from(token), Buffer.from(tokenData.token))

  if (isValid) {
    // Invalidate token after first use
    csrfTokens.delete(sessionId)
  }

  return isValid
}

/**
 * CSRF Protection Middleware
 * Add to middleware.ts for global protection
 */
export async function csrfProtectionMiddleware(request: NextRequest) {
  const method = request.method

  // Only protect state-changing operations
  if (!["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
    return NextResponse.next()
  }

  // Get token from header
  const csrfToken = request.headers.get("x-csrf-token")
  const sessionId = request.cookies.get("sessionId")?.value

  if (!csrfToken || !sessionId) {
    return NextResponse.json({ error: "Missing CSRF token" }, { status: 403 })
  }

  // Verify token
  if (!verifyCSRFToken(csrfToken, sessionId)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 })
  }

  return NextResponse.next()
}

/**
 * API Route Protection Decorator
 * Use in API routes to verify CSRF token
 * 
 * @example
 * export async function POST(request: NextRequest) {
 *   const validation = await validateCSRFToken(request);
 *   if (!validation.valid) {
 *     return validation.response;
 *   }
 *   // Your route handler
 * }
 */
export async function validateCSRFToken(request: NextRequest) {
  const method = request.method

  if (!["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
    return { valid: true }
  }

  const csrfToken = request.headers.get("x-csrf-token")
  const sessionId = request.cookies.get("sessionId")?.value

  if (!csrfToken || !sessionId) {
    return {
      valid: false,
      response: NextResponse.json({ error: "Missing CSRF token" }, { status: 403 }),
    }
  }

  const isValid = verifyCSRFToken(csrfToken, sessionId)

  if (!isValid) {
    return {
      valid: false,
      response: NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 }),
    }
  }

  return { valid: true }
}

/**
 * Inline CSRF token for HTML forms
 * 
 * @example
 * <form method="POST" action="/api/sell">
 *   <input type="hidden" name="csrfToken" value={csrfToken} />
 *   ...form fields...
 * </form>
 */
export function getCsrfTokenInput(token: string): string {
  return `<input type="hidden" name="csrfToken" value="${token}" />`
}

/**
 * Client-side hook for CSRF token
 * 
 * Usage in components:
 * const csrfToken = useCSRFToken();
 * 
 * Then include in fetch headers:
 * fetch('/api/endpoint', {
 *   method: 'POST',
 *   headers: {
 *     'x-csrf-token': csrfToken,
 *   },
 * })
 */
export function useCSRFToken(): string {
  if (typeof window === "undefined") return ""

  // Get from meta tag (set in layout.tsx)
  const metaTag = document.querySelector('meta[name="csrf-token"]')
  return metaTag?.getAttribute("content") || ""
}

/**
 * Enhanced fetch wrapper with CSRF token
 * 
 * @example
 * const response = await fetchWithCSRF('/api/endpoint', {
 *   method: 'POST',
 *   body: JSON.stringify(data),
 * });
 */
export async function fetchWithCSRF(
  url: string,
  options: RequestInit & { token?: string } = {}
) {
  const csrfToken = options.token || useCSRFToken()

  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      "x-csrf-token": csrfToken,
      "content-type": "application/json",
    },
  })
}
