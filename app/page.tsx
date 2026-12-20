"use client"

import { useState, useMemo, useEffect } from "react"
import { ChevronRight, ChevronLeft, Flame, MapPin, LayoutGrid, X, Eye, TrendingUp, Clock, Package } from "lucide-react"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { CategoryBar } from "@/components/category-bar"
import { CategoryGrid } from "@/components/category-grid"
import { ProductCard, ProductCardSkeleton } from "@/components/product-card"
import { TrendingSection } from "@/components/trending-section"
import { AdvancedFilters, type ProductFilters } from "@/components/advanced-filters"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { useLanguage, type TranslationKey } from "@/lib/i18n"
import { useApp } from "@/lib/store"
import { cn } from "@/lib/utils"
import { getRecentlyViewed } from "@/lib/recently-viewed"

export default function HomePage() {
  const { t, dir, language, isHydrated } = useLanguage()
  const { products, isLoading, getNearbyProducts, searchProducts, getTrendingProducts, getProductById } = useApp()
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [showCategoryGrid, setShowCategoryGrid] = useState(false)
  const [filters, setFilters] = useState<ProductFilters>({})
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([])
  const [visibleProductCount, setVisibleProductCount] = useState(20)
  const PAGE_SIZE = 20
  const safeDir = isHydrated ? dir : "ltr"

  // Load recently viewed products
  useEffect(() => {
    const viewedIds = getRecentlyViewed()
    const viewed = viewedIds
      .map((id) => getProductById(id))
      .filter(Boolean)
      .slice(0, 4)
    setRecentlyViewed(viewed)
  }, [getProductById])

  const filteredProducts = useMemo(() => {
    let result = searchQuery ? searchProducts(searchQuery) : products

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category === selectedCategory)
    }

    // Apply advanced filters
    if (filters.priceMin !== undefined) {
      result = result.filter((p) => p.price >= filters.priceMin!)
    }
    if (filters.priceMax !== undefined) {
      result = result.filter((p) => p.price <= filters.priceMax!)
    }
    if (filters.condition && filters.condition.length > 0) {
      result = result.filter((p) => filters.condition!.includes(p.condition || "used"))
    }
    if (filters.verified) {
      result = result.filter((p) => p.isVerified)
    }

    return result
  }, [products, selectedCategory, searchQuery, searchProducts, filters])

  const nearbyProducts = getNearbyProducts()
  const trendingProducts = getTrendingProducts()
  const visibleProducts = products.slice(0, visibleProductCount)
  const visibleFilteredProducts = filteredProducts.slice(0, visibleProductCount)
  const ChevronEnd = language === "ar" ? ChevronLeft : ChevronRight

  const isHome = !searchQuery && selectedCategory === "all"
  const hasActiveFilters = Object.keys(filters).length > 0

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat)
    setShowCategoryGrid(false)
  }

  // Marketplace statistics
  const stats = [
    { label: language === "ar" ? "منتجات" : "Products", value: products.length, icon: Package },
    { label: language === "ar" ? "عروضنا" : "Trending", value: trendingProducts.length, icon: TrendingUp },
    { label: language === "ar" ? "جديد اليوم" : "Today", value: products.filter((p) => {
      const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
      return new Date(p.createdAt) > dayAgo
    }).length, icon: Clock },
  ]

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header onSearch={setSearchQuery} />

      <main className="mx-auto max-w-lg" dir={safeDir}>
        {/* MARKETPLACE STATS BANNER */}
        {isHome && (
          <div className="grid grid-cols-3 gap-2 bg-gradient-to-r from-primary/10 to-primary/5 p-4">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="flex flex-col items-center gap-1 rounded-lg bg-white/50 p-3">
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="text-2xl font-bold text-foreground">{stat.value}</span>
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                </div>
              )
            })}
          </div>
        )}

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
            {/* Advanced filters button */}
            {!isHome && (
              <div className="shrink-0">
                <AdvancedFilters onFiltersChange={setFilters} language={language as any} />
              </div>
            )}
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

          {/* Active filters indicator */}
          {hasActiveFilters && (
            <div className="mb-3 flex items-center justify-between rounded-lg bg-blue-50 p-3 text-sm">
              <span className="text-blue-900">
                {language === "ar" ? "المرشحات نشطة" : "Filters active"}
              </span>
              <button
                onClick={() => setFilters({})}
                className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
              >
                {language === "ar" ? "إزالة" : "Clear"}
              </button>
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
                  {t(selectedCategory as TranslationKey)}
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
              {/* Recently Viewed */}
              {recentlyViewed.length > 0 && (
                <section className="mb-6">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Eye className="h-5 w-5 text-amber-500" />
                      <h2 className="text-base font-bold text-foreground">
                        {language === "ar" ? "شاهدت مؤخراً" : "Recently Viewed"}
                      </h2>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {recentlyViewed.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </section>
              )}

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
                {products.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {visibleProducts.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                ) : (
                  <EmptyState type="products" language={language as any} />
                )}
                {products.length > visibleProductCount && (
                  <div className="mt-4 flex justify-center">
                    <Button variant="outline" onClick={() => setVisibleProductCount((count) => count + PAGE_SIZE)}>
                      {language === "ar" ? "تحميل المزيد" : "Load more listings"}
                    </Button>
                  </div>
                )}
              </section>
            </>
          )}

          {/* Search / Category filtered results */}
          {!isLoading && !isHome && (
            <>
              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {visibleFilteredProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                <EmptyState type="products" language={language as any} />
              )}
              {filteredProducts.length > visibleProductCount && (
                <div className="mt-4 flex justify-center">
                  <Button variant="outline" onClick={() => setVisibleProductCount((count) => count + PAGE_SIZE)}>
                    {language === "ar" ? "تحميل المزيد" : "Load more listings"}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
