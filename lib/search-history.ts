const STORAGE_KEY = "dukanen_search_history"
const MAX_ITEMS = 10

export function getSearchHistory(): string[] {
  if (typeof window === "undefined") return []
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function addSearchHistory(query: string): void {
  if (typeof window === "undefined" || !query.trim()) return
  try {
    const history = getSearchHistory()
    const trimmed = query.trim()
    
    // Remove if exists, add to front
    const filtered = history.filter((h) => h.toLowerCase() !== trimmed.toLowerCase())
    const updated = [trimmed, ...filtered].slice(0, MAX_ITEMS)
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Silently fail
  }
}

export function removeSearchHistoryItem(query: string): void {
  if (typeof window === "undefined") return
  try {
    const history = getSearchHistory()
    const updated = history.filter((h) => h !== query)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Silently fail
  }
}

export function clearSearchHistory(): void {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Silently fail
  }
}
