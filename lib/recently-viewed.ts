/**
 * Recently Viewed Products Tracker
 * Uses localStorage to track user browsing history
 */

const STORAGE_KEY = "dukanen-recently-viewed"
const MAX_ITEMS = 10

export interface RecentlyViewed {
  productId: string
  viewedAt: string
}

export function getRecentlyViewed(): string[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []
    
    const items: RecentlyViewed[] = JSON.parse(data)
    return items
      .sort((a, b) => new Date(b.viewedAt).getTime() - new Date(a.viewedAt).getTime())
      .slice(0, MAX_ITEMS)
      .map((item) => item.productId)
  } catch (error) {
    console.error("Error reading recently viewed:", error)
    return []
  }
}

export function addRecentlyViewed(productId: string): void {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    let items: RecentlyViewed[] = data ? JSON.parse(data) : []
    
    // Remove if already exists
    items = items.filter((item) => item.productId !== productId)
    
    // Add to beginning
    items.push({
      productId,
      viewedAt: new Date().toISOString(),
    })
    
    // Keep only last MAX_ITEMS
    items = items.slice(-MAX_ITEMS)
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch (error) {
    console.error("Error saving recently viewed:", error)
  }
}

export function clearRecentlyViewed(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error("Error clearing recently viewed:", error)
  }
}
