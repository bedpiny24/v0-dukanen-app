"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export type Language = "en" | "ar"

export const translations = {
  en: {
    // Navigation
    home: "Home",
    sell: "Sell",
    chat: "Chat",
    profile: "Profile",
    
    // Common
    price: "Price",
    location: "Location",
    search: "Search products...",
    addProduct: "Add Product",
    category: "Category",
    description: "Description",
    filter: "Filter",
    
    // Categories
    electronics: "Electronics",
    food: "Food",
    fashion: "Fashion",
    agriculture: "Agriculture",
    services: "Services",
    all: "All",
    vehicles: "Vehicles",
    property: "Property",
    health: "Health & Beauty",
    jobs: "Jobs",
    babies: "Babies & Kids",
    pets: "Animals & Pets",
    construction: "Repair & Construction",
    ads: "ads",
    trending: "Trending",
    favorites: "Favorites",
    addToFavorites: "Add to Favorites",
    removeFromFavorites: "Remove from Favorites",
    condition: "Condition",
    brandNew: "Brand New",
    used: "Used",
    refurbished: "Refurbished",
    verifiedId: "Verified ID",
    premiumSeller: "Premium Seller",
    
    // Product
    contactSeller: "Contact Seller",
    callSeller: "Call Seller",
    chatWithSeller: "Chat with Seller",
    shareViaWhatsApp: "Share via WhatsApp",
    verifiedSeller: "Verified Seller",
    nearbyListings: "Nearby Listings",
    postedIn: "Posted in",
    
    // Auth
    login: "Login",
    logout: "Logout",
    phoneNumber: "Phone Number",
    enterOTP: "Enter OTP",
    sendOTP: "Send OTP",
    verifyOTP: "Verify OTP",
    welcomeBack: "Welcome back",
    loginToContinue: "Login to continue buying and selling",
    createAccount: "Create Account",
    name: "Name",
    
    // Sell
    uploadImage: "Upload Image",
    productTitle: "Product Title",
    setPrice: "Set Price",
    selectCategory: "Select Category",
    selectLocation: "Select Location",
    selectCity: "Select City",
    selectNeighborhood: "Select Neighborhood",
    customLocation: "Custom Location",
    publishListing: "Publish Listing",
    
    // Cities
    juba: "Juba",
    malakal: "Malakal",
    wau: "Wau",
    bor: "Bor",
    bentiu: "Bentiu",
    
    // Neighborhoods
    jebel: "Jebel",
    munuki: "Munuki",
    konyoKonyo: "Konyo Konyo",
    gudele: "Gudele",
    thongpiny: "Thongpiny",
    newSite: "New Site",
    custom: "Custom",
    
    // Chat
    typeMessage: "Type a message...",
    send: "Send",
    noMessages: "No messages yet",
    startConversation: "Start a conversation",
    
    // Profile
    settings: "Settings",
    language: "Language",
    myListings: "My Listings",
    savedItems: "Saved Items",
    editProfile: "Edit Profile",
    
    // App
    appName: "Dukanen",
    appNameAr: "دكانين",
    currency: "SSP",
    centralEquatoria: "Central Equatoria",
  },
  ar: {
    // Navigation
    home: "الرئيسية",
    sell: "بيع",
    chat: "الدردشة",
    profile: "الحساب",
    
    // Common
    price: "السعر",
    location: "الموقع",
    search: "ابحث عن منتجات...",
    addProduct: "إضافة منتج",
    category: "الفئة",
    description: "الوصف",
    filter: "تصفية",
    
    // Categories
    electronics: "إلكترونيات",
    food: "طعام",
    fashion: "أزياء",
    agriculture: "زراعة",
    services: "خدمات",
    all: "الكل",
    vehicles: "مركبات",
    property: "عقارات",
    health: "صحة وجمال",
    jobs: "وظائف",
    babies: "أطفال ورضع",
    pets: "حيوانات أليفة",
    construction: "إصلاح وبناء",
    ads: "إعلان",
    trending: "الأكثر رواجاً",
    favorites: "المفضلة",
    addToFavorites: "أضف للمفضلة",
    removeFromFavorites: "إزالة من المفضلة",
    condition: "الحالة",
    brandNew: "جديد",
    used: "مستعمل",
    refurbished: "مجدد",
    verifiedId: "هوية موثقة",
    premiumSeller: "بائع مميز",
    
    // Product
    contactSeller: "تواصل مع البائع",
    callSeller: "اتصل بالبائع",
    chatWithSeller: "محادثة مع البائع",
    shareViaWhatsApp: "مشاركة عبر واتساب",
    verifiedSeller: "بائع موثق",
    nearbyListings: "إعلانات قريبة",
    postedIn: "نشر في",
    
    // Auth
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    phoneNumber: "رقم الهاتف",
    enterOTP: "أدخل رمز التحقق",
    sendOTP: "إرسال رمز التحقق",
    verifyOTP: "تحقق من الرمز",
    welcomeBack: "مرحباً بعودتك",
    loginToContinue: "سجل الدخول للمتابعة في البيع والشراء",
    createAccount: "إنشاء حساب",
    name: "الاسم",
    
    // Sell
    uploadImage: "رفع صورة",
    productTitle: "عنوان المنتج",
    setPrice: "حدد السعر",
    selectCategory: "اختر الفئة",
    selectLocation: "اختر الموقع",
    selectCity: "اختر المدينة",
    selectNeighborhood: "اختر الحي",
    customLocation: "موقع مخصص",
    publishListing: "نشر الإعلان",
    
    // Cities
    juba: "جوبا",
    malakal: "ملكال",
    wau: "واو",
    bor: "بور",
    bentiu: "بانتيو",
    
    // Neighborhoods
    jebel: "جبل",
    munuki: "مونوكي",
    konyoKonyo: "كونيو كونيو",
    gudele: "قوديلي",
    thongpiny: "ثونغبيني",
    newSite: "الموقع الجديد",
    custom: "مخصص",
    
    // Chat
    typeMessage: "اكتب رسالة...",
    send: "إرسال",
    noMessages: "لا توجد رسائل",
    startConversation: "ابدأ محادثة",
    
    // Profile
    settings: "الإعدادات",
    language: "اللغة",
    myListings: "إعلاناتي",
    savedItems: "المحفوظات",
    editProfile: "تعديل الملف الشخصي",
    
    // App
    appName: "Dukanen",
    appNameAr: "دكانين",
    currency: "ج.ج",
    centralEquatoria: "الاستوائية الوسطى",
  },
} as const

export type TranslationKey = keyof typeof translations.en

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: TranslationKey) => string
  dir: "ltr" | "rtl"
  isHydrated: boolean
}

const LanguageContext = createContext<LanguageContextType | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en")
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("dukanen-language") as Language
    if (saved && (saved === "en" || saved === "ar")) {
      setLanguageState(saved)
    }
    setIsHydrated(true)
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem("dukanen-language", lang)
  }

  const t = (key: TranslationKey): string => {
    return translations[language][key] || key
  }

  const dir = language === "ar" ? "rtl" : "ltr"

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir, isHydrated }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
