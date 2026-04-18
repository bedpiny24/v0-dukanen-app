/**
 * Google Analytics Integration
 * 
 * Setup instructions:
 * 1. Create Google Analytics property at console.cloud.google.com
 * 2. Get your Measurement ID (G-XXXXXXXXXX)
 * 3. Add to .env.local: NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
 */

import { useEffect } from "react"

/**
 * Track custom events to Google Analytics
 */
export function trackEvent(eventName: string, eventData?: Record<string, any>) {
  if (typeof window !== "undefined" && (window as any).gtag) {
    ;(window as any).gtag("event", eventName, eventData)
  }
}

/**
 * Track page views
 */
export function trackPageView(path: string, title?: string) {
  if (typeof window !== "undefined" && (window as any).gtag) {
    ;(window as any).gtag("config", process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, {
      page_path: path,
      page_title: title,
    })
  }
}

/**
 * Set user ID for tracking
 */
export function setUserID(userId: string) {
  if (typeof window !== "undefined" && (window as any).gtag) {
    ;(window as any).gtag("config", process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, {
      user_id: userId,
    })
  }
}

/**
 * Predefined event types for Dukanen
 */
export const analyticsEvents = {
  // Product interactions
  PRODUCT_VIEW: "product_view",
  PRODUCT_SEARCH: "product_search",
  PRODUCT_FILTER: "product_filter",
  FAVORITE_ADD: "favorite_add",
  FAVORITE_REMOVE: "favorite_remove",

  // Listing management
  LISTING_CREATE: "listing_create",
  LISTING_UPDATE: "listing_update",
  LISTING_DELETE: "listing_delete",
  LISTING_VIEW: "listing_view",

  // Chat & Communication
  CHAT_OPEN: "chat_open",
  CONTACT_SELLER: "contact_seller",

  // User actions
  LOGIN: "login",
  SIGNUP: "signup",
  LOGOUT: "logout",
  PROFILE_UPDATE: "profile_update",

  // Sharing
  SHARE_PRODUCT: "share_product",
  REPORT_PRODUCT: "report_product",

  // Conversions
  LISTING_SHARED: "listing_shared",
  MESSAGE_SENT: "message_sent",

  // Errors
  ERROR: "error",
} as const

/**
 * Hook for tracking page views
 */
export function usePageView(path: string, title?: string) {
  useEffect(() => {
    trackPageView(path, title)
  }, [path, title])
}

/**
 * Hook for tracking custom events
 */
export function useTrackEvent(eventName: string, eventData?: Record<string, any>) {
  useEffect(() => {
    trackEvent(eventName, eventData)
  }, [eventName, eventData])
}

/**
 * Track search with query
 */
export function trackSearch(query: string, resultsCount?: number) {
  trackEvent(analyticsEvents.PRODUCT_SEARCH, {
    search_term: query,
    results_count: resultsCount,
  })
}

/**
 * Track product view with details
 */
export function trackProductView(productId: string, productTitle?: string, price?: number) {
  trackEvent(analyticsEvents.PRODUCT_VIEW, {
    product_id: productId,
    product_title: productTitle,
    product_price: price,
  })
}

/**
 * Track listing creation
 */
export function trackListingCreate(listingId: string, category?: string, price?: number) {
  trackEvent(analyticsEvents.LISTING_CREATE, {
    listing_id: listingId,
    category,
    price,
  })
}

/**
 * Track contact seller action
 */
export function trackContactSeller(sellerId: string, productId?: string) {
  trackEvent(analyticsEvents.CONTACT_SELLER, {
    seller_id: sellerId,
    product_id: productId,
  })
}

/**
 * Track error for analytics
 */
export function trackError(errorName: string, errorMessage?: string) {
  trackEvent(analyticsEvents.ERROR, {
    error_name: errorName,
    error_message: errorMessage,
  })
}

/**
 * Get Google Analytics script tag (add to head in layout)
 */
export function getAnalyticsScriptUrl() {
  if (!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) {
    return null
  }
  return `https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`
}
