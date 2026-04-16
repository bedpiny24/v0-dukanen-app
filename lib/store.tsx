"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User as SupabaseUser } from "@supabase/supabase-js"

export type PremiumTier = "vip_gold" | "vip" | "premium" | "diamond" | "enterprise" | null
export type ProductCondition = "new" | "used" | "refurbished"

export interface Product {
  id: string
  title: string
  titleAr?: string
  price: number
  image: string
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

// Mock data for initial display
const mockProducts: Product[] = [
  {
    id: "1",
    title: "Samsung Galaxy A54",
    titleAr: "سامسونج جالاكسي A54",
    price: 450000,
    image: "/placeholder.svg?height=300&width=300",
    category: "electronics",
    location: { city: "juba", neighborhood: "munuki" },
    description: "Brand new Samsung Galaxy A54, 128GB, Black color. Excellent battery life.",
    descriptionAr: "سامسونج جالاكسي A54 جديد، 128 جيجا، لون أسود.",
    sellerId: "seller1",
    sellerName: "John Deng",
    sellerPhone: "+211912345678",
    isVerified: true,
    hasVerifiedId: true,
    premiumTier: "vip_gold",
    condition: "new",
    createdAt: new Date("2026-04-08"),
  },
  {
    id: "2",
    title: "Fresh Vegetables Bundle",
    titleAr: "حزمة خضروات طازجة",
    price: 15000,
    image: "/placeholder.svg?height=300&width=300",
    category: "food",
    location: { city: "juba", neighborhood: "konyoKonyo" },
    description: "Fresh tomatoes, onions, and green peppers from local farms.",
    descriptionAr: "طماطم وبصل وفلفل أخضر طازج.",
    sellerId: "seller2",
    sellerName: "Mary Akol",
    sellerPhone: "+211923456789",
    isVerified: false,
    condition: "new",
    createdAt: new Date("2026-04-09"),
  },
  {
    id: "3",
    title: "Traditional Dress",
    titleAr: "فستان تقليدي",
    price: 85000,
    image: "/placeholder.svg?height=300&width=300",
    category: "fashion",
    location: { city: "juba", neighborhood: "jebel" },
    description: "Beautiful traditional South Sudanese dress, handmade with quality fabric.",
    descriptionAr: "فستان تقليدي جنوب سوداني جميل.",
    sellerId: "seller3",
    sellerName: "Grace Wani",
    sellerPhone: "+211934567890",
    isVerified: true,
    premiumTier: "diamond",
    condition: "new",
    createdAt: new Date("2026-04-10"),
  },
  {
    id: "4",
    title: "Farming Tools Set",
    titleAr: "مجموعة أدوات زراعية",
    price: 120000,
    image: "/placeholder.svg?height=300&width=300",
    category: "agriculture",
    location: { city: "juba", neighborhood: "gudele" },
    description: "Complete set of farming tools for all your agricultural needs.",
    descriptionAr: "مجموعة كاملة من أدوات الزراعة.",
    sellerId: "seller4",
    sellerName: "Peter Lado",
    sellerPhone: "+211945678901",
    isVerified: false,
    condition: "used",
    createdAt: new Date("2026-04-07"),
  },
  {
    id: "5",
    title: "Car Repair Services",
    titleAr: "خدمات إصلاح السيارات",
    price: 50000,
    image: "/placeholder.svg?height=300&width=300",
    category: "services",
    location: { city: "juba", neighborhood: "thongpiny" },
    description: "Professional car repair and maintenance services.",
    descriptionAr: "خدمات إصلاح وصيانة السيارات المحترفة.",
    sellerId: "seller5",
    sellerName: "James Kuol",
    sellerPhone: "+211956789012",
    isVerified: true,
    hasVerifiedId: true,
    premiumTier: "enterprise",
    createdAt: new Date("2026-04-06"),
  },
  {
    id: "6",
    title: "iPhone 14 Pro",
    titleAr: "آيفون 14 برو",
    price: 1200000,
    image: "/placeholder.svg?height=300&width=300",
    category: "electronics",
    location: { city: "juba", neighborhood: "newSite" },
    description: "iPhone 14 Pro, 256GB, excellent condition with all accessories.",
    descriptionAr: "آيفون 14 برو، 256 جيجا، حالة ممتازة.",
    sellerId: "seller6",
    sellerName: "David Machar",
    sellerPhone: "+211967890123",
    isVerified: true,
    premiumTier: "vip",
    condition: "used",
    createdAt: new Date("2026-04-05"),
  },
  {
    id: "7",
    title: "Toyota Corolla 2018",
    titleAr: "تويوتا كورولا 2018",
    price: 45000000,
    image: "/placeholder.svg?height=300&width=300",
    category: "vehicles",
    location: { city: "juba", neighborhood: "munuki" },
    description: "Well maintained Toyota Corolla, automatic transmission, low mileage.",
    descriptionAr: "تويوتا كورولا بحالة ممتازة، ناقل حركة أوتوماتيكي.",
    sellerId: "seller7",
    sellerName: "Emmanuel Taban",
    sellerPhone: "+211978901234",
    isVerified: true,
    hasVerifiedId: true,
    premiumTier: "premium",
    condition: "used",
    createdAt: new Date("2026-04-04"),
  },
  {
    id: "8",
    title: "3 Bedroom Apartment",
    titleAr: "شقة 3 غرف نوم",
    price: 2500000,
    image: "/placeholder.svg?height=300&width=300",
    category: "property",
    location: { city: "juba", neighborhood: "thongpiny" },
    description: "Spacious 3 bedroom apartment for rent, modern amenities included.",
    descriptionAr: "شقة واسعة 3 غرف نوم للإيجار.",
    sellerId: "seller8",
    sellerName: "Sarah Nyabol",
    sellerPhone: "+211989012345",
    isVerified: true,
    premiumTier: "vip_gold",
    createdAt: new Date("2026-04-03"),
  },
]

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
  const [products, setProducts] = useState<Product[]>(mockProducts)
  const [conversations] = useState<Conversation[]>([])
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
      setFavorites(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    const supabase = createClient()

    // Get initial session
    supabase.auth.getUser().then(({ data: { user } }) => {
      setCurrentUser(user)
      if (user) {
        fetchProfile(user.id)
      }
      setIsLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setCurrentUser(session?.user ?? null)
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setProfile(null)
        }
      }
    )

    // Fetch products from Supabase
    fetchProducts()

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId: string) => {
    const supabase = createClient()
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single()
    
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
  }

  const fetchProducts = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from("products")
      .select(`
        *,
        profiles:user_id (name, phone, is_verified)
      `)
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    if (data && data.length > 0) {
      const dbProducts: Product[] = data.map((p) => ({
        id: p.id,
        title: p.title,
        titleAr: p.title_ar,
        price: p.price,
        image: p.image_url || "/placeholder.svg?height=300&width=300",
        category: p.category,
        location: { city: p.city || "juba", neighborhood: p.neighborhood || "" },
        description: p.description || "",
        descriptionAr: p.description_ar,
        sellerId: p.user_id,
        sellerName: p.profiles?.name || "Seller",
        sellerPhone: p.profiles?.phone || "",
        isVerified: p.profiles?.is_verified || false,
        createdAt: new Date(p.created_at),
      }))
      setProducts([...dbProducts, ...mockProducts])
    }
  }

  const refreshProducts = async () => {
    await fetchProducts()
  }

  const addProduct = async (product: Omit<Product, "id" | "createdAt" | "sellerId" | "sellerName" | "sellerPhone">) => {
    if (!currentUser) throw new Error("You must be logged in to post a listing.")

    const supabase = createClient()
    const { data, error } = await supabase
      .from("products")
      .insert({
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
      })
      .select()
      .single()

    if (error) throw new Error(error.message)

    const newProduct: Product = {
      id: data.id,
      title: data.title,
      titleAr: data.title_ar,
      price: data.price,
      image: data.image_url || "/placeholder.svg?height=300&width=300",
      category: data.category,
      location: { city: data.city, neighborhood: data.neighborhood || "" },
      description: data.description || "",
      descriptionAr: data.description_ar,
      sellerId: currentUser.id,
      sellerName: profile?.name || "Seller",
      sellerPhone: profile?.phone || "",
      isVerified: profile?.isVerified || false,
      createdAt: new Date(data.created_at),
    }
    setProducts((prev) => [newProduct, ...prev])
  }

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    setCurrentUser(null)
    setProfile(null)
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
        p.description.toLowerCase().includes(lowerQuery) ||
        (p.titleAr && p.titleAr.includes(query)) ||
        (p.descriptionAr && p.descriptionAr.includes(query))
    )
  }

  const getTrendingProducts = () => {
    // Return products with premium tiers first, then by date
    return [...products]
      .sort((a, b) => {
        const tierOrder = { vip_gold: 5, diamond: 4, vip: 3, enterprise: 2, premium: 1, null: 0 }
        const aTier = tierOrder[a.premiumTier || "null"] || 0
        const bTier = tierOrder[b.premiumTier || "null"] || 0
        if (aTier !== bTier) return bTier - aTier
        return b.createdAt.getTime() - a.createdAt.getTime()
      })
      .slice(0, 8)
  }

  const getFavoriteProducts = () => {
    return products.filter((p) => favorites.includes(p.id))
  }

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const newFavorites = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
      localStorage.setItem("dukanen-favorites", JSON.stringify(newFavorites))
      return newFavorites
    })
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
