/**
 * Analytics tracking for user actions
 */

export type EventName =
  | "product_view"
  | "product_search"
  | "product_filter"
  | "listing_created"
  | "listing_deleted"
  | "favorite_added"
  | "favorite_removed"
  | "chat_opened"
  | "contact_seller_clicked"
  | "share_product_clicked"
  | "page_view"
  | "error"

export interface AnalyticsEvent {
  name: EventName
  properties?: Record<string, any>
  timestamp?: Date
}

class Analytics {
  private events: AnalyticsEvent[] = []

  /**
   * Track an event
   */
  track(name: EventName, properties?: Record<string, any>) {
    const event: AnalyticsEvent = {
      name,
      properties,
      timestamp: new Date(),
    }

    this.events.push(event)

    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.log(`[Analytics] ${name}`, properties)
    }

    // Send to analytics service (e.g., Google Analytics, Mixpanel)
    this.sendToService(event)
  }

  /**
   * Get all tracked events (for debugging)
   */
  getEvents(): AnalyticsEvent[] {
    return this.events
  }

  /**
   * Clear all events
   */
  clearEvents() {
    this.events = []
  }

  /**
   * Send event to external service
   */
  private sendToService(event: AnalyticsEvent) {
    try {
      // Implement your analytics service here
      // Examples: Google Analytics, Mixpanel, Segment, etc.
      if (typeof window !== "undefined" && (window as any).gtag) {
        ;(window as any).gtag("event", event.name, event.properties)
      }
    } catch (error) {
      console.error("[Analytics] Failed to send event:", error)
    }
  }
}

export const analytics = new Analytics()

/**
 * Hook for analytics tracking
 */
export function useAnalytics() {
  return {
    track: (name: EventName, properties?: Record<string, any>) => {
      analytics.track(name, properties)
    },
  }
}
