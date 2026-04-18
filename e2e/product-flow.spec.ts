/**
 * E2E Tests for Product Listing Flow
 */

import { test, expect } from "@playwright/test"

test.describe("Product Listing Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the sell page
    await page.goto("/sell")
  })

  test("should fill and submit a product listing", async ({ page }) => {
    // Fill product title
    await page.fill('input[placeholder*="Product"]', "iPhone 13 Pro")

    // Fill price
    await page.fill('input[type="number"]', "80000")

    // Fill description
    await page.fill('textarea', "Excellent condition, barely used, original box included")

    // Select category
    await page.click('select[name="category"]')
    await page.click('option:has-text("Electronics")')

    // Select condition
    await page.click('input[value="like-new"]')

    // Check terms
    await page.click('input[type="checkbox"]')

    // Submit form
    await page.click('button:has-text("List Product")')

    // Verify success notification
    await expect(page.locator("text=Product listing created")).toBeVisible()
  })

  test("should show validation errors for empty fields", async ({ page }) => {
    // Try to submit without filling fields
    await page.click('button:has-text("List Product")')

    // Verify error messages
    await expect(page.locator("text=Product title is required")).toBeVisible()
    await expect(page.locator("text=Price is required")).toBeVisible()
  })

  test("should show character count for description", async ({ page }) => {
    const textarea = page.locator('textarea[name="description"]')

    await textarea.type("Test description")

    // Character count should update
    await expect(page.locator("text=/\\d+ \/ 1000/")).toBeVisible()
  })
})

test.describe("Product Search Flow", () => {
  test("should search for products", async ({ page }) => {
    await page.goto("/")

    // Fill search input
    await page.fill('input[placeholder*="Search"]', "iPhone")

    // Press Enter
    await page.press('input[placeholder*="Search"]', "Enter")

    // Verify products are displayed
    await expect(page.locator('[data-testid="product-card"]').first()).toBeVisible()
  })

  test("should filter by price range", async ({ page }) => {
    await page.goto("/")

    // Open filters (if mobile, click filter button)
    const filterButton = page.locator('button:has-text("Filter")')
    if (await filterButton.isVisible()) {
      await filterButton.click()
    }

    // Set max price
    await page.fill('input[name="maxPrice"]', "100000")

    // Apply filter
    await page.click('button:has-text("Apply")')

    // Verify filtered results
    await expect(page.locator('[data-testid="product-card"]')).toHaveCount(/[1-9]/)
  })

  test("should filter by category", async ({ page }) => {
    await page.goto("/")

    // Open filters
    const filterButton = page.locator('button:has-text("Filter")')
    if (await filterButton.isVisible()) {
      await filterButton.click()
    }

    // Select category
    await page.click('input[value="electronics"]')

    // Apply filter
    await page.click('button:has-text("Apply")')

    // Verify results
    await expect(page.locator('[data-testid="product-card"]').first()).toBeVisible()
  })
})

test.describe("Product Detail Page", () => {
  test("should display product details", async ({ page }) => {
    await page.goto("/")

    // Click first product
    await page.click('[data-testid="product-card"]')

    // Verify elements on detail page
    await expect(page.locator("h1")).toContainText(/./i) // Has title

    // Price should be visible
    await expect(page.locator("text=/SSP/")).toBeVisible()

    // Contact button should be present
    await expect(page.locator('button:has-text("Contact")')).toBeVisible()
  })

  test("should add/remove favorite", async ({ page }) => {
    await page.goto("/")
    await page.click('[data-testid="product-card"]')

    const favoriteButton = page.locator('button:has-text("Favorite")')

    // Add to favorite
    await favoriteButton.click()
    await expect(page.locator("text=Added to favorites")).toBeVisible()

    // Remove from favorite
    await favoriteButton.click()
    await expect(page.locator("text=Removed from favorites")).toBeVisible()
  })

  test("should open contact seller dialog", async ({ page }) => {
    await page.goto("/")
    await page.click('[data-testid="product-card"]')

    // Click contact button
    await page.click('button:has-text("Contact")')

    // Dialog should be visible
    await expect(page.locator("[role='dialog']")).toBeVisible()
  })
})

test.describe("Chat Flow", () => {
  test("should open chat with seller", async ({ page }) => {
    await page.goto("/")

    // Click product
    await page.click('[data-testid="product-card"]')

    // Open contact dialog
    await page.click('button:has-text("Contact")')

    // Send message
    await page.fill('textarea[placeholder*="message"]', "Is this still available?")
    await page.click('button:has-text("Send")')

    // Verify message sent
    await expect(page.locator("text=Message sent")).toBeVisible()
  })

  test("should view chat history", async ({ page }) => {
    await page.goto("/chat")

    // Should show list of chats
    await expect(page.locator('[data-testid="chat-item"]').first()).toBeVisible()

    // Click on chat
    await page.click('[data-testid="chat-item"]')

    // Should show messages
    await expect(page.locator('[data-testid="message-item"]').first()).toBeVisible()
  })
})

test.describe("My Listings Page", () => {
  test("should display user listings", async ({ page }) => {
    await page.goto("/my-listings")

    // Should show listings
    await expect(page.locator('[data-testid="listing-card"]').first()).toBeVisible()
  })

  test("should delete a listing", async ({ page }) => {
    await page.goto("/my-listings")

    // Click delete button
    await page.click('button[aria-label="Delete"]')

    // Confirm deletion
    await page.click('button:has-text("Delete")')

    // Verify success
    await expect(page.locator("text=Listing deleted")).toBeVisible()
  })

  test("should edit a listing", async ({ page }) => {
    await page.goto("/my-listings")

    // Click edit button
    await page.click('button[aria-label="Edit"]')

    // Verify we're on edit page
    await expect(page).toHaveURL(/\/product\/.*\/edit/)
  })
})

test.describe("Mobile Responsive", () => {
  test.use({ viewport: { width: 375, height: 667 } })

  test("should display bottom navigation on mobile", async ({ page }) => {
    await page.goto("/")

    // Bottom nav should be visible
    await expect(page.locator('[data-testid="bottom-nav"]')).toBeVisible()
  })

  test("should display mobile menu", async ({ page }) => {
    await page.goto("/")

    // Click menu button
    await page.click('button[aria-label="Menu"]')

    // Menu should be visible
    await expect(page.locator("[role='navigation']")).toBeVisible()
  })
})

test.describe("Dark Mode", () => {
  test("should toggle dark mode", async ({ page }) => {
    await page.goto("/")

    // Click theme toggle
    await page.click('button[aria-label="Toggle dark mode"]')

    // Verify dark mode is applied
    const html = page.locator("html")
    await expect(html).toHaveClass(/dark/)
  })
})
