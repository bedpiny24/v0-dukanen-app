# Development Guide - Dukanen Marketplace

## Quick Start

### Installation
```bash
pnpm install
pnpm dev
```

## Project Structure

```
.
├── app/                    # Next.js App Router
│   ├── admin/             # Admin dashboard
│   ├── auth/              # Authentication
│   ├── chat/              # Messaging
│   ├── favorites/         # Saved items
│   ├── login/             # Login/signup
│   ├── my-listings/       # User listings
│   ├── product/           # Product details
│   ├── profile/           # User profile
│   ├── sell/              # List product
│   └── layout.tsx         # Root layout
├── components/            # Reusable UI components
│   ├── ui/               # shadcn/ui components
│   ├── error-boundary.tsx # Global error handler
│   ├── product-filters.tsx # Filter UI
│   └── report-product-dialog.tsx # Report UI
├── lib/                   # Utilities & hooks
│   ├── validation.ts     # Input validators
│   ├── helpers.ts        # Helper functions
│   ├── analytics.ts      # Event tracking
│   ├── logger.ts         # Error logging
│   ├── rate-limit.ts     # Rate limiting
│   ├── pagination.ts     # Pagination utilities
│   └── store.tsx         # Global state (Zustand)
├── hooks/                # Custom React hooks
│   └── use-confirm.tsx   # Confirmation dialog hook
├── styles/               # Global CSS
│   └── animations.css    # Animation definitions
└── __tests__/            # Test files
    └── utils.test.ts    # Example tests
```

## Using Key Features

### 1. Input Validation

```typescript
import { validators } from "@/lib/validation"

// Validate a product title
const result = validators.title("My Product")
if (result.valid) {
  console.log("Title is valid!")
} else {
  console.error(result.error) // "Title must be at least 3 characters"
}

// Validate price
const priceResult = validators.price("50000")

// Validate phone number
const phoneResult = validators.phone("+211912345678")

// Validate image file
const imageResult = validators.imageFile(file)
```

### 2. Confirmation Dialogs

```typescript
import { useConfirm, ConfirmDialog } from "@/hooks/use-confirm"

function MyComponent() {
  const { isOpen, options, showConfirm, handleConfirm, handleCancel } = useConfirm()

  const handleDelete = async () => {
    const confirmed = await showConfirm({
      title: "Delete?",
      description: "This action cannot be undone.",
      confirmText: "Delete",
      isDangerous: true,
    })

    if (confirmed) {
      // Proceed with deletion
    }
  }

  return (
    <>
      <button onClick={handleDelete}>Delete Item</button>
      <ConfirmDialog
        isOpen={isOpen}
        options={options}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </>
  )
}
```

### 3. Analytics Tracking

```typescript
import { useAnalytics } from "@/lib/analytics"

function ProductCard({ product }) {
  const { track } = useAnalytics()

  const handleClick = () => {
    track("product_view", { productId: product.id, category: product.category })
  }

  return <div onClick={handleClick}>{product.title}</div>
}
```

### 4. Error Logging

```typescript
import { logger } from "@/lib/logger"

try {
  // Some operation
} catch (error) {
  logger.error("Failed to upload image", error)
}

// Set user context for error tracking
logger.setUser("user-123", "user@example.com")
```

### 5. Rate Limiting

```typescript
import { loginLimiter } from "@/lib/rate-limit"

function LoginForm() {
  const handleLogin = () => {
    if (!loginLimiter.isAllowed()) {
      console.error("Too many login attempts. Try again later.")
      return
    }

    // Proceed with login
  }
}
```

### 6. Helper Functions

```typescript
import { maskPhoneNumber, copyToClipboard, formatTimeAgo, debounce } from "@/lib/helpers"

// Mask phone for display
const masked = maskPhoneNumber("+211912345678") // "+211*****5678"

// Copy to clipboard
const success = await copyToClipboard("https://dukanen.com/product/123")

// Format relative time
const time = formatTimeAgo(new Date(), "en") // "2 hours ago"

// Debounce search
const debouncedSearch = debounce((query) => {
  // Search API call
}, 300)
```

### 7. Pagination

```typescript
import { getPaginationParams, sortProducts, SortOption } from "@/lib/pagination"

const page = 1
const limit = 12
const { page: p, offset, limit: l } = getPaginationParams(page, limit)

// Sort products
const sorted = sortProducts(products, "price-low" as SortOption)
```

## Error Handling

All pages should be wrapped with ErrorBoundary for graceful error handling:

```typescript
import { ErrorBoundary } from "@/components/error-boundary"

export default function Page() {
  return (
    <ErrorBoundary>
      <YourComponent />
    </ErrorBoundary>
  )
}
```

## Testing

### Run Tests
```bash
pnpm test
```

### Write Tests
```typescript
import { render, screen } from "@/lib/test-utils"
import { MyComponent } from "@/components/my-component"

describe("MyComponent", () => {
  it("should render correctly", () => {
    render(<MyComponent />)
    expect(screen.getByText("Hello")).toBeInTheDocument()
  })
})
```

## Environment Variables

Create a `.env.local` file:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key

# Base URL
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Analytics
GA_MEASUREMENT_ID=G_XXXXXXXXXX

# Error Tracking
SENTRY_DSN=https://xxxx@yyyy.ingest.sentry.io/zzzz
```

## Common Tasks

### Add a New Page with Validation

```typescript
"use client"

import { useState } from "react"
import { validators } from "@/lib/validation"
import { toast } from "sonner"

export default function MyPage() {
  const [value, setValue] = useState("")
  const validation = validators.title(value)

  const handleSubmit = () => {
    if (!validation.valid) {
      toast.error(validation.error)
      return
    }
    // Proceed
  }

  return (
    <div>
      <input value={value} onChange={(e) => setValue(e.target.value)} />
      {!validation.valid && <p className="text-red-500">{validation.error}</p>}
      <button onClick={handleSubmit}>Submit</button>
    </div>
  )
}
```

### Track User Actions

```typescript
const { track } = useAnalytics()

// Track page view
track("page_view", { path: "/products" })

// Track search
track("product_search", { query: "electronics", results: 42 })

// Track errors
track("error", { message: "Upload failed", code: "UPLOAD_ERROR" })
```

### Handle Confirmations

```typescript
const { showConfirm } = useConfirm()

const result = await showConfirm({
  title: "Are you sure?",
  description: "This cannot be undone.",
  confirmText: "Yes, proceed",
  cancelText: "Cancel",
  isDangerous: true,
})

if (result) {
  // User confirmed
}
```

## Performance Tips

1. Use `debounce()` for search input
2. Use `throttle()` for scroll events
3. Lazy load images with Next.js `Image` component
4. Use `useMemo()` for expensive calculations
5. Implement pagination for large lists
6. Use `safeJsonParse()` instead of direct parse

## Security Best Practices

1. **Never expose full phone numbers** - Use `maskPhoneNumber()`
2. **Validate all user input** - Use validators from `lib/validation.ts`
3. **Sanitize JSON** - Use `safeJsonParse()`
4. **Limit API calls** - Use rate limiters
5. **Log errors securely** - Use `logger.error()`
6. **Check user context** - Always verify `currentUser` before operations

## Debugging

### Enable Debug Logging
```typescript
import { logger } from "@/lib/logger"

logger.debug("Debug message", { data: value })
```

### View All Analytics Events
```typescript
import { analytics } from "@/lib/analytics"

console.log(analytics.getEvents())
```

### View Rate Limit Status
```typescript
import { apiLimiter } from "@/lib/rate-limit"

console.log("Remaining:", apiLimiter.getRemaining())
```

## Troubleshooting

### "TranslationKey not found"
Make sure you've exported `TranslationKey` from `lib/i18n.tsx` and imported it correctly.

### Tests not running
Check that `jest.config.js` and `jest.setup.js` are in the root directory and dependencies are installed.

### Rate limiting too strict/loose
Adjust the config in `lib/rate-limit.ts`:
```typescript
const apiLimiter = new RateLimiter({
  maxRequests: 20, // Increase/decrease
  windowMs: 60000,  // Adjust time window
})
```

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Testing Library](https://testing-library.com)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

Last updated: April 2026
