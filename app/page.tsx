"use client"

import { useState, useMemo } from "react"
import { ChevronRight, ChevronLeft, Flame, MapPin, LayoutGrid, X } from "lucide-react"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { CategoryBar } from "@/components/category-bar"
import { CategoryGrid } from "@/components/category-grid"
import { ProductCard, ProductCardSkeleton } from "@/components/product-card"
import { TrendingSection } from "@/components/trending-section"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"
import { useApp } from "@/lib/store"

export default function HomePage() {
  const { t, dir, language, isHydrated } = useLanguage()
  const { products, isLoading, getNearbyProducts, searchProducts, getTrendingProducts } = useApp()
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
  const ChevronEnd = language === "ar" ? ChevronLeft : ChevronRight

  const isHome = !searchQuery && selectedCategory === "all"

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat)
    setShowCategoryGrid(false)
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header onSearch={setSearchQuery} />

      <main className="mx-auto max-w-lg" dir={safeDir}>
        {/* Category bar strip */}
        <div className="sticky top-[88px] z-30 bg-background/95 px-4 py-2 shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCategoryGrid((v) => !v)}
              aria-label="Browse all categories"
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                showCategoryGrid
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {language === "ar" ? "تصفح" : "Browse"}
            </button>
            <div className="min-w-0 flex-1">
              <CategoryBar selected={selectedCategory} onSelect={setSelectedCategory} />
            </div>
          </div>
        </div>

        <div className="px-4 pt-3">
          {/* Category Grid overlay */}
          {showCategoryGrid && (
            <div className="mb-4 rounded-2xl border border-border bg-card p-4 shadow-lg">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold text-foreground">
                  {language === "ar" ? "جميع الأقسام" : "All Categories"}
                </h2>
                <button
                  onClick={() => setShowCategoryGrid(false)}
                  className="rounded-full p-1 text-muted-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <CategoryGrid onSelect={handleCategorySelect} />
            </div>
          )}

          {/* Search result header */}
          {searchQuery && (
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{filteredProducts.length}</span>{" "}
                {language === "ar" ? `نتيجة لـ "${searchQuery}"` : `results for "${searchQuery}"`}
              </p>
              <Button variant="ghost" size="sm" onClick={() => setSearchQuery("")} className="h-7 px-2 text-xs">
                {language === "ar" ? "مسح" : "Clear"}
              </Button>
            </div>
          )}

          {/* Selected category header */}
          {selectedCategory !== "all" && !searchQuery && (
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-6 w-1.5 rounded-full bg-primary" />
                <h2 className="text-base font-bold text-foreground">
                  {t(selectedCategory as keyof typeof import("@/lib/i18n").translations.en)}
                </h2>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                {filteredProducts.length} {t("ads")}
              </span>
            </div>
          )}

          {/* Loading skeletons */}
          {isLoading && (
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Home sections */}
          {!isLoading && isHome && (
            <>
              {/* Trending */}
              {trendingProducts.length > 0 && (
                <section className="mb-6">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Flame className="h-5 w-5 text-orange-500" />
                      <h2 className="text-base font-bold text-foreground">{t("trending")}</h2>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 gap-0.5 px-2 text-xs text-primary">
                      {language === "ar" ? "الكل" : "See all"} <ChevronEnd className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <TrendingSection products={trendingProducts.slice(0, 4)} />
                </section>
              )}

              {/* Nearby */}
              {nearbyProducts.length > 0 && (
                <section className="mb-6">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      <h2 className="text-base font-bold text-foreground">{t("nearbyListings")}</h2>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 gap-0.5 px-2 text-xs text-primary">
                      {language === "ar" ? "الكل" : "See all"} <ChevronEnd className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {nearbyProducts.slice(0, 6).map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </section>
              )}

              {/* All listings */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-bold text-foreground">
                    {language === "ar" ? "أحدث الإعلانات" : "Latest Listings"}
                  </h2>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                    {products.length} {t("ads")}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {products.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </section>
            </>
          )}

          {/* Search / Category filtered results */}
          {!isLoading && !isHome && (
            <div className="grid grid-cols-2 gap-3">
              {filteredProducts.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && filteredProducts.length === 0 && !isHome && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <span className="text-4xl">🛍️</span>
              </div>
              <p className="text-base font-semibold text-foreground">
                {language === "ar" ? "لا توجد نتائج" : "No results found"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {language === "ar"
                  ? "جرب كلمات بحث مختلفة أو تصفح الأقسام"
                  : "Try different keywords or browse categories"}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => { setSearchQuery(""); setSelectedCategory("all") }}
              >
                {language === "ar" ? "مسح الفلاتر" : "Clear filters"}
              </Button>
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}

// cn helper is needed here too
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}
