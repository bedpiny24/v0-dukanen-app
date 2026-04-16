"use client"

import { useState, useMemo } from "react"
import Image from "next/image"
import { ChevronRight, ChevronLeft, Grid3X3, List } from "lucide-react"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { CategoryBar } from "@/components/category-bar"
import { CategoryGrid } from "@/components/category-grid"
import { ProductCard } from "@/components/product-card"
import { TrendingSection } from "@/components/trending-section"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"
import { useApp } from "@/lib/store"

export default function HomePage() {
  const { t, dir, language, isHydrated } = useLanguage()
  const { products, getNearbyProducts, searchProducts, getTrendingProducts } = useApp()
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [showCategoryGrid, setShowCategoryGrid] = useState(false)
  const safeDir = isHydrated ? dir : "ltr"

  const filteredProducts = useMemo(() => {
    let result = searchQuery ? searchProducts(searchQuery) : products

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category === selectedCategory)
    }

    return result
  }, [products, selectedCategory, searchQuery, searchProducts])

  const nearbyProducts = getNearbyProducts()
  const trendingProducts = getTrendingProducts()

  const ChevronIcon = language === "ar" ? ChevronLeft : ChevronRight

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category)
    setShowCategoryGrid(false)
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header onSearch={setSearchQuery} />

      <main className="mx-auto max-w-lg px-4 py-4" dir={safeDir}>
        {/* Hero Logo - only show when no search */}
        {!searchQuery && selectedCategory === "all" && (
          <div className="mb-4 flex items-center justify-center rounded-xl bg-gradient-to-br from-primary/5 via-secondary/5 to-primary/10 py-6">
            <Image
              src="/dukanen-logo.svg"
              alt="Dukanen"
              width={180}
              height={60}
              className="h-auto w-44"
              priority
            />
          </div>
        )}

        {/* Category Toggle */}
        <div className="mb-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowCategoryGrid(!showCategoryGrid)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
          >
            <Grid3X3 className="h-4 w-4" />
            <span>{t("all")} {t("category")}</span>
            <ChevronIcon className="h-4 w-4" />
          </Button>
        </div>

        {/* Category Grid (Jiji style) */}
        {showCategoryGrid && (
          <div className="mb-6">
            <CategoryGrid onSelect={handleCategorySelect} />
          </div>
        )}

        {/* Category Pills */}
        <CategoryBar selected={selectedCategory} onSelect={setSelectedCategory} />

        {/* Trending Section */}
        {!searchQuery && selectedCategory === "all" && trendingProducts.length > 0 && (
          <TrendingSection products={trendingProducts} />
        )}

        {/* Nearby Listings */}
        {!searchQuery && selectedCategory === "all" && nearbyProducts.length > 0 && (
          <section className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                {t("nearbyListings")}
              </h2>
              <Button variant="link" size="sm" className="text-primary">
                {t("all")}
                <ChevronIcon className="ms-1 h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {nearbyProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* All Products / Search Results */}
        <section className="mt-6">
          {searchQuery && (
            <p className="mb-3 text-sm text-muted-foreground">
              {filteredProducts.length} {language === "ar" ? "نتيجة لـ" : "results for"} &ldquo;{searchQuery}&rdquo;
            </p>
          )}
          
          {selectedCategory !== "all" && !searchQuery && (
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                {t(selectedCategory as keyof typeof import("@/lib/i18n").translations.en)}
              </h2>
              <span className="text-sm text-muted-foreground">
                {filteredProducts.length} {t("ads")}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <List className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-medium text-muted-foreground">
                {language === "ar" ? "لا توجد منتجات" : "No products found"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {language === "ar" ? "جرب تعديل البحث أو الفلاتر" : "Try adjusting your search or filters"}
              </p>
            </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  )
}
