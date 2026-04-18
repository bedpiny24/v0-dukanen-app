/**
 * Pagination utilities
 */

export interface PaginationParams {
  page: number
  limit: number
  offset: number
}

/**
 * Get pagination params from page number
 */
export function getPaginationParams(page: number = 1, limit: number = 12): PaginationParams {
  const validPage = Math.max(1, page)
  return {
    page: validPage,
    limit,
    offset: (validPage - 1) * limit,
  }
}

/**
 * Calculate total pages
 */
export function getTotalPages(total: number, limit: number): number {
  return Math.ceil(total / limit)
}

/**
 * Check if there's a next page
 */
export function hasNextPage(page: number, total: number, limit: number): boolean {
  return page < getTotalPages(total, limit)
}

/**
 * Check if there's a previous page
 */
export function hasPrevPage(page: number): boolean {
  return page > 1
}

export type SortOption = "newest" | "oldest" | "price-low" | "price-high" | "trending"

/**
 * Sort products
 */
export function sortProducts<T extends { price?: number; createdAt?: Date }>(
  items: T[],
  sort: SortOption
): T[] {
  const sorted = [...items]
  switch (sort) {
    case "newest":
      return sorted.sort((a, b) => {
        const aDate = new Date(a.createdAt || 0).getTime()
        const bDate = new Date(b.createdAt || 0).getTime()
        return bDate - aDate
      })
    case "oldest":
      return sorted.sort((a, b) => {
        const aDate = new Date(a.createdAt || 0).getTime()
        const bDate = new Date(b.createdAt || 0).getTime()
        return aDate - bDate
      })
    case "price-low":
      return sorted.sort((a, b) => (a.price || 0) - (b.price || 0))
    case "price-high":
      return sorted.sort((a, b) => (b.price || 0) - (a.price || 0))
    default:
      return sorted
  }
}
