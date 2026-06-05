/**
 * Comprehensive Database Service
 * All database operations for the Dukanen marketplace app
 * Centralized access to Supabase for consistency and maintainability
 */

import { createClient } from "@/lib/supabase/client"
import type { Product } from "@/lib/store"

// ============================================================================
// PRODUCTS - Core marketplace listing operations
// ============================================================================

export async function fetchAllActiveProducts() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      profiles!seller_id (id, name, email, is_verified)
    `)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function fetchProductsByCategory(category: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      profiles!seller_id (id, name, email, is_verified)
    `)
    .eq("category", category)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function fetchProductById(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      profiles!seller_id (id, name, email, is_verified),
      reviews!product_id (id, rating, comment, reviewer:reviewer_id(name), created_at)
    `)
    .eq("id", id)
    .single()

  if (error) throw error
  return data
}

export async function fetchProductsByCity(city: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      profiles!seller_id (id, name, email, is_verified)
    `)
    .eq("location", city)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function fetchUserProducts(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("seller_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function fetchTrendingProducts(days: number = 7) {
  const supabase = createClient()
  const sinceDate = new Date()
  sinceDate.setDate(sinceDate.getDate() - days)

  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      profiles!seller_id (id, name, email, is_verified)
    `)
    .gte("created_at", sinceDate.toISOString())
    .order("views_count", { ascending: false })
    .limit(10)

  if (error) throw error
  return data || []
}

export async function createProduct(product: {
  title: string
  description?: string
  price: number
  category: string
  location?: string
  image_url?: string
  seller_id: string
  condition?: string
}) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .insert([product])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateProduct(
  id: string,
  updates: Partial<{
    title: string
    description: string
    price: number
    image_url: string
    category: string
    location: string
  }>
) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteProduct(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from("products").delete().eq("id", id)

  if (error) throw error
}

// ============================================================================
// PROFILES - User profile and verification
// ============================================================================

export async function fetchProfile(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()

  if (error) throw error
  return data
}

export async function updateProfile(
  userId: string,
  updates: Partial<{
    name: string
    phone: string
    city: string
    bio: string
    profile_picture_url: string
    is_seller: boolean
  }>
) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select()
    .single()

  if (error) throw error
  return data
}

// ============================================================================
// FAVORITES - Liked products
// ============================================================================

export async function fetchFavorites(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("favorites")
    .select("product_id")
    .eq("user_id", userId)

  if (error) throw error
  return data?.map((f) => f.product_id) || []
}

export async function addFavorite(userId: string, productId: string) {
  const supabase = createClient()
  const { error } = await supabase
    .from("favorites")
    .insert([{ user_id: userId, product_id: productId }])

  if (error) throw error
}

export async function removeFavorite(userId: string, productId: string) {
  const supabase = createClient()
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("product_id", productId)

  if (error) throw error
}

// ============================================================================
// MESSAGES - Direct messaging between users
// ============================================================================

export async function sendMessage(
  senderId: string,
  recipientId: string,
  productId: string | null,
  content: string
) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("messages")
    .insert([
      {
        sender_id: senderId,
        recipient_id: recipientId,
        product_id: productId,
        content,
      },
    ])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function fetchMessages(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("messages")
    .select(`
      *,
      sender:sender_id (name, profile_picture_url),
      product:product_id (title, image_url)
    `)
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

// ============================================================================
// REVIEWS - Product ratings and feedback
// ============================================================================

export async function fetchProductReviews(productId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("reviews")
    .select(`
      *,
      reviewer:reviewer_id (name, profile_picture_url, is_verified)
    `)
    .eq("product_id", productId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function createReview(review: {
  product_id: string
  reviewer_id: string
  seller_id: string
  rating: number
  comment?: string
}) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("reviews")
    .insert([review])
    .select()
    .single()

  if (error) throw error
  return data
}

// ============================================================================
// REPORTS - Product reports for moderation
// ============================================================================

export async function reportProduct(report: {
  product_id: string
  reporter_id: string
  reason: string
  details?: string
}) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("product_reports")
    .insert([report])
    .select()
    .single()

  if (error) throw error
  return data
}

// ============================================================================
// SEARCH & FILTERING
// ============================================================================

export async function searchProducts(query: string, category?: string, location?: string) {
  const supabase = createClient()
  let dbQuery = supabase
    .from("products")
    .select(`
      *,
      profiles!seller_id (id, name, email, is_verified)
    `)
    .or(`title.ilike.%${query}%,description.ilike.%${query}%`)

  if (category && category !== "all") {
    dbQuery = dbQuery.eq("category", category)
  }

  if (location && location !== "all") {
    dbQuery = dbQuery.eq("location", location)
  }

  const { data, error } = await dbQuery.order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function filterProducts(filters: {
  category?: string
  location?: string
  minPrice?: number
  maxPrice?: number
  condition?: string
}) {
  const supabase = createClient()
  let query = supabase
    .from("products")
    .select(`
      *,
      profiles!seller_id (id, name, email, is_verified)
    `)

  if (filters.category && filters.category !== "all") {
    query = query.eq("category", filters.category)
  }

  if (filters.location && filters.location !== "all") {
    query = query.eq("location", filters.location)
  }

  if (filters.minPrice) {
    query = query.gte("price", filters.minPrice)
  }

  if (filters.maxPrice) {
    query = query.lte("price", filters.maxPrice)
  }

  if (filters.condition && filters.condition !== "all") {
    query = query.eq("condition", filters.condition)
  }

  const { data, error } = await query.order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

// ============================================================================
// ANALYTICS - View tracking and engagement
// ============================================================================

export async function incrementProductViews(productId: string) {
  const supabase = createClient()
  const { data: product, error: fetchError } = await supabase
    .from("products")
    .select("views_count")
    .eq("id", productId)
    .single()

  if (fetchError || !product) {
    console.error("Error fetching product views:", fetchError)
    return
  }

  const { error: updateError } = await supabase
    .from("products")
    .update({ views_count: (product.views_count || 0) + 1 })
    .eq("id", productId)

  if (updateError) {
    console.error("Error updating views:", updateError)
  }
}
