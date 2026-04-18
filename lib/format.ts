/**
 * Formatting Utilities
 * Consistent formatting for prices, dates, phone numbers, etc.
 */

/**
 * Format price based on language/locale
 */
export function formatPrice(price: number, language: "en" | "ar" = "en"): string {
  return new Intl.NumberFormat(
    language === "ar" ? "ar-SD" : "en-SS",
    {
      style: "currency",
      currency: "SSP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }
  ).format(price)
}

/**
 * Format price without currency symbol
 */
export function formatPriceSimple(price: number, language: "en" | "ar" = "en"): string {
  return new Intl.NumberFormat(
    language === "ar" ? "ar-SD" : "en-SS"
  ).format(price)
}

/**
 * Format date relative to now (e.g., "2 hours ago")
 */
export function formatTimeAgo(date: Date, language: "en" | "ar" = "en"): string {
  const now = new Date()
  const secondsAgo = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (secondsAgo < 60) {
    return language === "ar" ? "الآن" : "Just now"
  }

  const minutesAgo = Math.floor(secondsAgo / 60)
  if (minutesAgo < 60) {
    return language === "ar"
      ? `منذ ${minutesAgo} دقيقة`
      : `${minutesAgo}m ago`
  }

  const hoursAgo = Math.floor(minutesAgo / 60)
  if (hoursAgo < 24) {
    return language === "ar"
      ? `منذ ${hoursAgo} ساعة`
      : `${hoursAgo}h ago`
  }

  const daysAgo = Math.floor(hoursAgo / 24)
  if (daysAgo < 7) {
    return language === "ar"
      ? `منذ ${daysAgo} يوم`
      : `${daysAgo}d ago`
  }

  const weeksAgo = Math.floor(daysAgo / 7)
  if (weeksAgo < 4) {
    return language === "ar"
      ? `منذ ${weeksAgo} أسبوع`
      : `${weeksAgo}w ago`
  }

  return formatDate(date, language)
}

/**
 * Format date as readable string
 */
export function formatDate(date: Date, language: "en" | "ar" = "en"): string {
  return new Intl.DateTimeFormat(
    language === "ar" ? "ar-SD" : "en-SS",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  ).format(date)
}

/**
 * Format date and time
 */
export function formatDateTime(date: Date, language: "en" | "ar" = "en"): string {
  return new Intl.DateTimeFormat(
    language === "ar" ? "ar-SD" : "en-SS",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  ).format(date)
}

/**
 * Format phone number for South Sudan
 */
export function formatPhone(phone: string): string {
  // Remove any non-digits
  const cleaned = phone.replace(/\D/g, "")

  // South Sudan format: +211 XXX XXX XXX
  if (cleaned.length === 12 && cleaned.startsWith("211")) {
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9)}`
  }

  return phone
}

/**
 * Truncate text to specified length
 */
export function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + "…"
}

/**
 * Capitalize first letter
 */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
}

/**
 * Convert to title case
 */
export function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .split(" ")
    .map((word) => capitalize(word))
    .join(" ")
}

/**
 * Format large numbers with K, M suffix
 */
export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1) + "M"
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + "K"
  }
  return num.toString()
}

/**
 * Format rating as stars
 */
export function formatRating(rating: number, maxRating: number = 5): {
  filled: number
  half: boolean
  empty: number
} {
  const filled = Math.floor(rating)
  const half = rating % 1 >= 0.5
  const empty = maxRating - filled - (half ? 1 : 0)

  return { filled, half, empty }
}
