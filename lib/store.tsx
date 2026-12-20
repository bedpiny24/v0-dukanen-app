"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User as SupabaseUser } from "@supabase/supabase-js"
import * as dbService from "@/lib/database"

export type PremiumTier = "vip_gold" | "vip" | "premium" | "diamond" | "enterprise" | null
export type ProductCondition = "new" | "used" | "refurbished"

export interface Product {
  id: string
  title: string
  titleAr?: string
  price: number
  image: string
  images?: string[]
  category: string
  location: {
    city: string
    neighborhood: string
  }
  description: string
  descriptionAr?: string
  sellerId: string
  sellerName: string
  sellerPhone: string
  isVerified?: boolean
  hasVerifiedId?: boolean
  premiumTier?: PremiumTier
  condition?: ProductCondition
  createdAt: Date
  views?: number
}

export interface Conversation {
  id: string
  productId: string
  productTitle: string
  productImage: string
  otherUserId: string
  otherUserName: string
  lastMessage: string
  lastMessageTime: Date
  unreadCount: number
}

export interface Profile {
  id: string
  name: string | null
  phone: string | null
  city: string
  neighborhood: string
  isVerified: boolean
}

interface AppContextType {
  products: Product[]
  conversations: Conversation[]
  currentUser: SupabaseUser | null
  profile: Profile | null
  selectedCity: string
  selectedNeighborhood: string
  isLoading: boolean
  favorites: string[]
  setSelectedCity: (city: string) => void
  setSelectedNeighborhood: (neighborhood: string) => void
  addProduct: (product: Omit<Product, "id" | "createdAt" | "sellerId" | "sellerName" | "sellerPhone">) => Promise<void>
  getProductsByCategory: (category: string) => Product[]
  getProductById: (id: string) => Product | undefined
  getNearbyProducts: () => Product[]
  searchProducts: (query: string) => Product[]
  getTrendingProducts: () => Product[]
  getFavoriteProducts: () => Product[]
  toggleFavorite: (productId: string) => void
  isFavorite: (productId: string) => boolean
  refreshProducts: () => Promise<void>
  signOut: () => Promise<void>
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentUser, setCurrentUser] = useState<SupabaseUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [selectedCity, setSelectedCity] = useState("juba")
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [favorites, setFavorites] = useState<string[]>([])

  // Load favorites from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("dukanen-favorites")
    if (saved) {
      try {
        setFavorites(JSON.parse(saved))
      } catch (error) {
        console.error("Failed to parse favorites from localStorage:", error)
        localStorage.removeItem("dukanen-favorites")
      }
    }
  }, [])

  useEffect(() => {
    const supabase = createClient()

    // Get initial session
    supabase.auth.getUser().then(({ data: { user } }) => {
      setCurrentUser(user)
      if (user) {
        void loadUserData(user.id)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setCurrentUser(session?.user ?? null)
        if (session?.user) {
          await loadUserData(session.user.id)
        } else {
          setProfile(null)
          setFavorites([])
          setConversations([])
        }
      }
    )

    // Fetch products from Supabase only (no mock data)
    fetchProducts()

    return () => subscription?.unsubscribe()
  }, [])

  const loadUserData = async (userId: string) => {
    await Promise.all([fetchProfile(userId), fetchUserFavorites(userId), fetchUserConversations(userId)])
  }

  const fetchUserFavorites = async (userId: string) => {
    try {
      const ids = await dbService.fetchFavorites(userId)
      setFavorites(ids)
      localStorage.setItem("dukanen-favorites", JSON.stringify(ids))
    } catch (error) {
      console.error("Error fetching Supabase favorites:", error)
    }
  }

  const fetchUserConversations = async (userId: string) => {
    try {
      const rows = await dbService.fetchConversations(userId)
      setConversations(rows.map((row: any) => ({
        id: row.id, productId: row.productId, productTitle: row.productTitle,
        productImage: row.productImage || "/placeholder.svg?height=300&width=300",
        otherUserId: row.otherUserId, otherUserName: row.otherUserName || "Dukanen user",
        lastMessage: row.lastMessage || "",
        lastMessageTime: new Date(row.lastMessageTime || row.createdAt),
        unreadCount: row.unreadCount || 0,
      })))
    } catch (error) {
      console.error("Error fetching conversations:", error)
    }
  }

  const fetchProfile = async (userId: string) => {
    try {
      const data = await dbService.fetchProfile(userId)
      if (data) {
        setProfile({
          id: data.id,
          name: data.name,
          phone: data.phone,
          city: data.city || "Juba",
          neighborhood: data.neighborhood || "Jebel",
          isVerified: data.is_verified || false,
        })
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
    }
  }

  const fetchProducts = async () => {
    try {
      const data = await dbService.fetchAllActiveProducts()
      const dbProducts: Product[] = data.map((p) => ({
        id: p.id,
        title: p.title,
        titleAr: p.title_ar,
        price: Number(p.price),
        image: p.image_url || (Array.isArray(p.images_json) ? p.images_json[0] : null) || "/placeholder.svg?height=300&width=300",
        images: Array.isArray(p.images_json) ? p.images_json : [],
        category: p.category,
        location: { city: p.city || "juba", neighborhood: p.neighborhood || "" },
        description: p.description || "",
        descriptionAr: p.description_ar,
        sellerId: p.user_id,
        sellerName: p.profiles?.name || "Seller",
        sellerPhone: p.profiles?.phone || "",
        isVerified: p.profiles?.is_verified || false,
        condition: (p.condition || "used") as ProductCondition,
        createdAt: new Date(p.created_at),
        views: Number(p.views || 0),
      }))
      setProducts(dbProducts)
    } catch (error) {
      console.error("Error fetching products:", error)
      setProducts([])
    } finally {
      setIsLoading(false)
    }
  }

  const refreshProducts = async () => {
    await fetchProducts()
  }

  const addProduct = async (product: Omit<Product, "id" | "createdAt" | "sellerId" | "sellerName" | "sellerPhone">) => {
    if (!currentUser) throw new Error("You must be logged in to post a listing.")

    try {
      const data = await dbService.createProduct({
        user_id: currentUser.id,
        title: product.title,
        title_ar: product.titleAr,
        description: product.description,
        description_ar: product.descriptionAr,
        price: product.price,
        category: product.category,
        city: product.location.city,
        neighborhood: product.location.neighborhood,
        image_url: product.image,
        images_json: product.images?.length ? product.images : [product.image],
      })

      const newProduct: Product = {
        id: data.id,
        title: data.title,
        titleAr: data.title_ar,
        price: Number(data.price),
        image: data.image_url || product.image || "/placeholder.svg?height=300&width=300",
        images: Array.isArray(data.images_json) ? data.images_json : (product.images || [product.image]),
        category: data.category,
        location: { city: data.city, neighborhood: data.neighborhood || "" },
        description: data.description || "",
        descriptionAr: data.description_ar,
        sellerId: currentUser.id,
        sellerName: profile?.name || "Seller",
        sellerPhone: profile?.phone || "",
        isVerified: profile?.isVerified || false,
        condition: (data.condition || "used") as ProductCondition,
        createdAt: new Date(data.created_at),
        views: Number(data.views || 0),
      }
      setProducts((prev) => [newProduct, ...prev])
    } catch (error) {
      console.error("Error adding product:", error)
      throw error
    }
  }

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    setCurrentUser(null)
    setProfile(null)
    setProducts([])
    setFavorites([])
    setConversations([])
  }

  const getProductsByCategory = (category: string) => {
    if (category === "all") return products
    return products.filter((p) => p.category === category)
  }

  const getProductById = (id: string) => {
    return products.find((p) => p.id === id)
  }

  const getNearbyProducts = () => {
    return products.filter((p) => p.location.city.toLowerCase() === selectedCity.toLowerCase())
  }

  const searchProducts = (query: string) => {
    const lowerQuery = query.toLowerCase()
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(lowerQuery) ||
        p.titleAr?.toLowerCase().includes(lowerQuery) ||
        p.description.toLowerCase().includes(lowerQuery)
    )
  }

  const getTrendingProducts = () => {
    // Sort by recency (trending = recently added)
    const week = Date.now() - 7 * 24 * 60 * 60 * 1000
    return products
      .filter((p) => p.createdAt.getTime() > week)
      .sort((a, b) => {
        const engagementDifference = (b.views || 0) - (a.views || 0)
        return engagementDifference || b.createdAt.getTime() - a.createdAt.getTime()
      })
      .slice(0, 10)
  }

  const getFavoriteProducts = () => {
    return products.filter((p) => favorites.includes(p.id))
  }

  const toggleFavorite = (productId: string) => {
    if (!currentUser) {
      console.error("Must be logged in to favorite products")
      return
    }

    const newFavorites = favorites.includes(productId)
      ? favorites.filter((id) => id !== productId)
      : [...favorites, productId]

    setFavorites(newFavorites)
    localStorage.setItem("dukanen-favorites", JSON.stringify(newFavorites))

    // Sync with Supabase
    if (favorites.includes(productId)) {
      dbService.removeFavorite(currentUser.id, productId).catch((err) => console.error("Error removing favorite:", err))
    } else {
      dbService.addFavorite(currentUser.id, productId).catch((err) => console.error("Error adding favorite:", err))
    }
  }

  const isFavorite = (productId: string) => {
    return favorites.includes(productId)
  }

  return (
    <AppContext.Provider
      value={{
        products,
        conversations,
        currentUser,
        profile,
        selectedCity,
        selectedNeighborhood,
        isLoading,
        favorites,
        setSelectedCity,
        setSelectedNeighborhood,
        addProduct,
        getProductsByCategory,
        getProductById,
        getNearbyProducts,
        searchProducts,
        getTrendingProducts,
        getFavoriteProducts,
        toggleFavorite,
        isFavorite,
        refreshProducts,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}

export const cities = ["juba", "malakal", "wau", "bor", "bentiu"] as const
export const neighborhoods = ["jebel", "munuki", "konyoKonyo", "gudele", "thongpiny", "newSite", "custom"] as const
export const categories = ["all", "electronics", "food", "fashion", "agriculture", "services"] as const
