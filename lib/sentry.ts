/**
 * Sentry Error Tracking Integration
 * 
 * Setup instructions:
 * 1. Install: npm install @sentry/nextjs
 * 2. Add to .env.local: NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn
 * 3. Run: npm run build
 */

import * as Sentry from "@sentry/nextjs"

const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN

// Only initialize if DSN is provided
if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,

    // Performance Monitoring
    integrations: [
      new Sentry.Replay({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],

    // Capture 100% of Replays for sampling, plus 100% of transactions with an error
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    // Performance monitoring
    maxBreadcrumbs: 50,
    maxValueLength: 1024,

    // Ignore specific errors
    ignoreErrors: [
      // Browser extensions
      "top.GLOBALS",
      "chrome://extensions/",
      "moz-extension://",

      // Known third-party errors
      "ResizeObserver loop limit exceeded",
      "Non-Error promise rejection captured",
    ],

    // Environment-specific settings
    ...(process.env.NODE_ENV === "development" && {
      debug: true,
    }),
  })
}

export default Sentry
