/**
 * Logging and error tracking utilities
 * Can be integrated with Sentry, LogRocket, etc.
 */

export type LogLevel = "debug" | "info" | "warn" | "error"

interface LogEntry {
  level: LogLevel
  message: string
  data?: any
  timestamp: Date
  stack?: string
}

class Logger {
  private logs: LogEntry[] = []
  private isDev = process.env.NODE_ENV === "development"

  private createEntry(level: LogLevel, message: string, data?: any): LogEntry {
    return {
      level,
      message,
      data,
      timestamp: new Date(),
      stack: new Error().stack,
    }
  }

  debug(message: string, data?: any) {
    const entry = this.createEntry("debug", message, data)
    this.logs.push(entry)
    if (this.isDev) {
      console.debug(`[DEBUG] ${message}`, data)
    }
  }

  info(message: string, data?: any) {
    const entry = this.createEntry("info", message, data)
    this.logs.push(entry)
    console.info(`[INFO] ${message}`, data)
  }

  warn(message: string, data?: any) {
    const entry = this.createEntry("warn", message, data)
    this.logs.push(entry)
    console.warn(`[WARN] ${message}`, data)
    this.sendToService(entry)
  }

  error(message: string, error?: Error | any) {
    const entry = this.createEntry("error", message, error)
    this.logs.push(entry)
    console.error(`[ERROR] ${message}`, error)
    this.sendToService(entry)
  }

  /**
   * Set user context for error tracking
   */
  setUser(userId: string, email?: string) {
    if (typeof window !== "undefined" && (window as any).Sentry) {
      ;(window as any).Sentry.setUser({ id: userId, email })
    }
  }

  /**
   * Clear user context
   */
  clearUser() {
    if (typeof window !== "undefined" && (window as any).Sentry) {
      ;(window as any).Sentry.setUser(null)
    }
  }

  /**
   * Get all logs
   */
  getLogs(): LogEntry[] {
    return this.logs
  }

  /**
   * Clear logs
   */
  clearLogs() {
    this.logs = []
  }

  /**
   * Send to external service (Sentry, LogRocket, etc.)
   */
  private sendToService(entry: LogEntry) {
    try {
      // Only send errors and warnings
      if (entry.level === "error" || entry.level === "warn") {
        // Integrate with Sentry
        if (typeof window !== "undefined" && (window as any).Sentry) {
          ;(window as any).Sentry.captureMessage(entry.message, entry.level)
        }
      }
    } catch (err) {
      console.error("[Logger] Failed to send to service:", err)
    }
  }
}

export const logger = new Logger()

/**
 * Hook for logging
 */
export function useLogger() {
  return logger
}
