/**
 * Utility functions for common operations
 */

/**
 * Mask phone number: +211912345678 -> +2119*****5678
 */
export function maskPhoneNumber(phone: string): string {
  if (!phone || phone.length < 8) return phone
  const countryCode = phone.startsWith("+") ? phone.slice(0, 4) : ""
  const start = countryCode || phone.slice(0, 2)
  const end = phone.slice(-4)
  const masked = "*".repeat(Math.max(1, phone.length - start.length - end.length))
  return start + masked + end
}

/**
 * Copy text to clipboard with feedback
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    console.error("Failed to copy:", err)
    // Fallback for older browsers
    try {
      const textarea = document.createElement("textarea")
      textarea.value = text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
      return true
    } catch (fallbackErr) {
      console.error("Fallback copy failed:", fallbackErr)
      return false
    }
  }
}

/**
 * Format time ago for listings (e.g., "2 days ago")
 */
export function formatTimeAgo(date: Date | string, language: string = "en"): string {
  const d = typeof date === "string" ? new Date(date) : date
  const diff = Math.floor((Date.now() - d.getTime()) / 1000)

  if (diff < 60) return language === "ar" ? "الآن" : "Just now"
  if (diff < 3600)
    return language === "ar" ? `قبل ${Math.floor(diff / 60)} د` : `${Math.floor(diff / 60)}m ago`
  if (diff < 86400)
    return language === "ar" ? `قبل ${Math.floor(diff / 3600)} س` : `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800)
    return language === "ar" ? `قبل ${Math.floor(diff / 86400)} ي` : `${Math.floor(diff / 86400)}d ago`

  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  }
  return d.toLocaleDateString(language === "ar" ? "ar-SA" : "en-US", options)
}

/**
 * Format bytes to readable size
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
}

/**
 * Debounce function for search and input
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return function (...args: Parameters<T>) {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * Throttle function for scroll and resize events
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return function (...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Safe JSON parse with fallback
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json)
  } catch {
    return fallback
  }
}
