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
      profiles:user_id (id, name, phone, is_verified)
    `)
    .eq("is_active", true)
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
      profiles:user_id (id, name, phone, is_verified)
    `)
    .eq("category", category)
    .eq("is_active", true)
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
      profiles:user_id (id, name, phone, is_verified),
      reviews:id (id, rating, comment, reviewer:profiles!reviewer_id (name), created_at)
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
      profiles:user_id (id, name, phone, is_verified)
    `)
    .eq("city", city)
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function fetchUserProducts(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("user_id", userId)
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
      profiles:user_id (id, name, phone, is_verified)
    `)
    .eq("is_active", true)
    .gte("created_at", sinceDate.toISOString())
    .order("created_at", { ascending: false })
    .limit(10)

  if (error) throw error
  return data || []
}

export async function createProduct(product: {
  title: string
  title_ar?: string
  description: string
  description_ar?: string
  price: number
  category: string
  city: string
  neighborhood?: string
  image_url?: string
  user_id: string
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
    is_active: boolean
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
    neighborhood: string
    language: string
    is_verified: boolean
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
// CONVERSATIONS & MESSAGES - Real-time chat
// ============================================================================

export async function fetchConversations(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("conversations")
    .select(`
      *,
      product:product_id (title, image_url),
      last_message_sender:profiles!user_id (name, phone)
    `)
    .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
    .order("last_message_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function fetchConversationMessages(conversationId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("messages")
    .select(`
      *,
      sender:profiles!sender_id (name, phone)
    `)
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })

  if (error) throw error
  return data || []
}

export async function createConversation(
  productId: string,
  buyerId: string,
  sellerId: string
) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("conversations")
    .insert([
      {
        product_id: productId,
        buyer_id: buyerId,
        seller_id: sellerId,
        last_message_at: new Date().toISOString(),
      },
    ])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function sendMessage(
  conversationId: string,
  senderId: string,
  content: string
) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("messages")
    .insert([
      {
        conversation_id: conversationId,
        sender_id: senderId,
        content,
        created_at: new Date().toISOString(),
      },
    ])
    .select()
    .single()

  if (error) throw error
  return data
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
      reviewer:profiles!reviewer_id (name, is_verified)
    `)
    .eq("product_id", productId)
    .eq("status", "approved")
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function createReview(review: {
  product_id: string
  reviewer_id: string
  rating: number
  comment: string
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

export async function searchProducts(query: string, category?: string, city?: string) {
  const supabase = createClient()
  let dbQuery = supabase
    .from("products")
    .select(`
      *,
      profiles:user_id (id, name, phone, is_verified)
    `)
    .eq("is_active", true)
    .or(`title.ilike.%${query}%,description.ilike.%${query}%`)

  if (category && category !== "all") {
    dbQuery = dbQuery.eq("category", category)
  }

  if (city && city !== "all") {
    dbQuery = dbQuery.eq("city", city)
  }

  const { data, error } = await dbQuery.order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function filterProducts(filters: {
  category?: string
  city?: string
  minPrice?: number
  maxPrice?: number
  condition?: string
}) {
  const supabase = createClient()
  let query = supabase
    .from("products")
    .select(`
      *,
      profiles:user_id (id, name, phone, is_verified)
    `)
    .eq("is_active", true)

  if (filters.category && filters.category !== "all") {
    query = query.eq("category", filters.category)
  }

  if (filters.city && filters.city !== "all") {
    query = query.eq("city", filters.city)
  }

  if (filters.minPrice) {
    query = query.gte("price", filters.minPrice)
  }

  if (filters.maxPrice) {
    query = query.lte("price", filters.maxPrice)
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
  const { error } = await supabase.rpc("increment_product_views", {
    product_id: productId,
  })

  if (error) {
    console.error("Error incrementing view:", error)
    // Don't throw to avoid breaking the user experience
  }
}

// Fallback if RPC not available - update views directly
export async function updateProductViews(productId: string) {
  const supabase = createClient()
  const { data: product, error: fetchError } = await supabase
    .from("products")
    .select("views")
    .eq("id", productId)
    .single()

  if (fetchError || !product) {
    console.error("Error fetching product views:", fetchError)
    return
  }

  const { error: updateError } = await supabase
    .from("products")
    .update({ views: (product.views || 0) + 1 })
    .eq("id", productId)

  if (updateError) {
    console.error("Error updating views:", updateError)
  }
}
