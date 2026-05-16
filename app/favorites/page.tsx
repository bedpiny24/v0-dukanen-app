"use client"

import { Heart } from "lucide-react"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"
import { useApp } from "@/lib/store"
import Link from "next/link"

export default function FavoritesPage() {
  const { t, dir, language, isHydrated } = useLanguage()
  const { getFavoriteProducts } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const favoriteProducts = getFavoriteProducts()

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-10">
      <header className="sticky top-0 z-40 border-b border-border bg-card pt-safe">
        <div className="mx-auto max-w-lg px-4 py-4 md:max-w-4xl md:px-6 lg:max-w-6xl xl:max-w-7xl">
          <h1 className="text-xl font-bold text-foreground md:text-2xl">
            {t("favorites")}
          </h1>
        </div>
      </header>

      <main
        className="mx-auto max-w-lg px-4 py-4 md:max-w-4xl md:px-6 md:py-6 lg:max-w-6xl xl:max-w-7xl"
        dir={safeDir}
      >
        {favoriteProducts.length > 0 ? (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              {favoriteProducts.length} {language === "ar" ? "منتج محفوظ" : "saved items"}
            </p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
              {favoriteProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <Heart className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">
              {language === "ar" ? "لا توجد منتجات محفوظة" : "No saved items yet"}
            </h2>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              {language === "ar" 
                ? "اضغط على أيقونة القلب لحفظ المنتجات التي تعجبك"
                : "Tap the heart icon on products you like to save them here"}
            </p>
            <Link href="/">
              <Button className="mt-6">
                {language === "ar" ? "تصفح المنتجات" : "Browse Products"}
              </Button>
            </Link>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
