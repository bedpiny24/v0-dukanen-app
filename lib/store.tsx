"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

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
  createdAt: Date
}

export interface ChatMessage {
  id: string
  senderId: string
  receiverId: string
  productId: string
  message: string
  timestamp: Date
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

export interface User {
  id: string
  name: string
  phone: string
  isVerified: boolean
}

// Mock data
const mockProducts: Product[] = [
  {
    id: "1",
    title: "Samsung Galaxy A54",
    titleAr: "سامسونج جالاكسي A54",
    price: 450000,
    image: "/placeholder.svg?height=300&width=300",
    category: "electronics",
    location: { city: "juba", neighborhood: "munuki" },
    description: "Brand new Samsung Galaxy A54, 128GB, Black color. Comes with charger and case.",
    descriptionAr: "سامسونج جالاكسي A54 جديد، 128 جيجا، لون أسود. يأتي مع شاحن وحافظة.",
    sellerId: "seller1",
    sellerName: "John Deng",
    sellerPhone: "+211912345678",
    isVerified: true,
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
    description: "Fresh tomatoes, onions, and green peppers from the market.",
    descriptionAr: "طماطم وبصل وفلفل أخضر طازج من السوق.",
    sellerId: "seller2",
    sellerName: "Mary Akol",
    sellerPhone: "+211923456789",
    isVerified: false,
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
    description: "Beautiful traditional South Sudanese dress, perfect for ceremonies.",
    descriptionAr: "فستان تقليدي جنوب سوداني جميل، مثالي للمناسبات.",
    sellerId: "seller3",
    sellerName: "Grace Wani",
    sellerPhone: "+211934567890",
    isVerified: true,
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
    description: "Complete set of farming tools including hoe, rake, and shovel.",
    descriptionAr: "مجموعة كاملة من أدوات الزراعة تشمل معول ومشط ومجرفة.",
    sellerId: "seller4",
    sellerName: "Peter Lado",
    sellerPhone: "+211945678901",
    isVerified: false,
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
    description: "Professional car repair and maintenance services. All car brands.",
    descriptionAr: "خدمات إصلاح وصيانة السيارات المحترفة. جميع الماركات.",
    sellerId: "seller5",
    sellerName: "James Kuol",
    sellerPhone: "+211956789012",
    isVerified: true,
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
    description: "iPhone 14 Pro, 256GB, Deep Purple. Excellent condition.",
    descriptionAr: "آيفون 14 برو، 256 جيجا، بنفسجي غامق. حالة ممتازة.",
    sellerId: "seller6",
    sellerName: "David Machar",
    sellerPhone: "+211967890123",
    isVerified: true,
    createdAt: new Date("2026-04-05"),
  },
]

const mockConversations: Conversation[] = [
  {
    id: "conv1",
    productId: "1",
    productTitle: "Samsung Galaxy A54",
    productImage: "/placeholder.svg?height=60&width=60",
    otherUserId: "seller1",
    otherUserName: "John Deng",
    lastMessage: "Is this still available?",
    lastMessageTime: new Date("2026-04-10T10:30:00"),
    unreadCount: 2,
  },
  {
    id: "conv2",
    productId: "3",
    productTitle: "Traditional Dress",
    productImage: "/placeholder.svg?height=60&width=60",
    otherUserId: "seller3",
    otherUserName: "Grace Wani",
    lastMessage: "Yes, I can deliver to Munuki",
    lastMessageTime: new Date("2026-04-09T15:45:00"),
    unreadCount: 0,
  },
]

interface AppContextType {
  products: Product[]
  conversations: Conversation[]
  currentUser: User | null
  selectedCity: string
  selectedNeighborhood: string
  setSelectedCity: (city: string) => void
  setSelectedNeighborhood: (neighborhood: string) => void
  setCurrentUser: (user: User | null) => void
  addProduct: (product: Omit<Product, "id" | "createdAt">) => void
  getProductsByCategory: (category: string) => Product[]
  getProductById: (id: string) => Product | undefined
  getNearbyProducts: () => Product[]
  searchProducts: (query: string) => Product[]
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(mockProducts)
  const [conversations] = useState<Conversation[]>(mockConversations)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [selectedCity, setSelectedCity] = useState("juba")
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("all")

  const addProduct = (product: Omit<Product, "id" | "createdAt">) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
      createdAt: new Date(),
    }
    setProducts((prev) => [newProduct, ...prev])
  }

  const getProductsByCategory = (category: string) => {
    if (category === "all") return products
    return products.filter((p) => p.category === category)
  }

  const getProductById = (id: string) => {
    return products.find((p) => p.id === id)
  }

  const getNearbyProducts = () => {
    return products.filter((p) => p.location.city === selectedCity)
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

  return (
    <AppContext.Provider
      value={{
        products,
        conversations,
        currentUser,
        selectedCity,
        selectedNeighborhood,
        setSelectedCity,
        setSelectedNeighborhood,
        setCurrentUser,
        addProduct,
        getProductsByCategory,
        getProductById,
        getNearbyProducts,
        searchProducts,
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
