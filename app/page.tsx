"use client"

import { useState, useMemo, useEffect } from "react"
import { ChevronRight, ChevronLeft, Flame, MapPin, LayoutGrid, X, Eye, TrendingUp, Clock, Package } from "lucide-react"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { CategoryBar } from "@/components/category-bar"
import { CategoryGrid } from "@/components/category-grid"
import { ProductCard, ProductCardSkeleton } from "@/components/product-card"
import { AdvancedFilters, type ProductFilters } from "@/components/advanced-filters"
import { LocationFilter } from "@/components/location-filter"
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
  const [locationFilter, setLocationFilter] = useState<"all" | "nearby">("all")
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

    // Apply location filter
    if (locationFilter === "nearby") {
      result = getNearbyProducts()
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
  }, [products, selectedCategory, searchQuery, searchProducts, locationFilter, getNearbyProducts, filters])

  const nearbyProducts = getNearbyProducts()
  const trendingProducts = getTrendingProducts()
  const ChevronEnd = language === "ar" ? ChevronLeft : ChevronRight

  const isHome = !searchQuery && selectedCategory === "all"
  const hasActiveFilters = Object.keys(filters).length > 0

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat)
    setShowCategoryGrid(false)
  }

  // Marketplace statistics
  const todayCount = products.filter((p) => {
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    return new Date(p.createdAt) > dayAgo
  }).length
  const stats = [
    { label: language === "ar" ? "منتجات" : "Products", value: products.length, icon: Package },
    { label: language === "ar" ? "الأكثر رواجاً" : "Trending", value: trendingProducts.length, icon: TrendingUp },
    { label: language === "ar" ? "جديد اليوم" : "Today", value: todayCount, icon: Clock },
  ]
  // Only show stats banner once the marketplace has meaningful traction
  const showStats = products.length >= 6

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-10">
      <Header onSearch={setSearchQuery} />

      <main className="mx-auto max-w-lg md:max-w-4xl lg:max-w-6xl xl:max-w-7xl" dir={safeDir}>
        {/* MARKETPLACE STATS BANNER */}
        {isHome && showStats && (
          <div className="grid grid-cols-3 gap-2 bg-gradient-to-r from-primary/10 to-primary/5 p-4 md:gap-4 md:p-6">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div
                  key={stat.label}
                  className="flex flex-col items-center gap-1 rounded-lg bg-white/50 p-3 md:p-4"
                >
                  <Icon className="h-5 w-5 text-primary md:h-6 md:w-6" />
                  <span className="text-2xl font-bold text-foreground md:text-3xl">{stat.value}</span>
                  <span className="text-xs text-muted-foreground md:text-sm">{stat.label}</span>
                </div>
              )
            })}
          </div>
        )}

        {/* Category bar strip */}
        <div className="sticky top-[88px] z-30 bg-background/95 px-4 py-2 shadow-sm backdrop-blur-sm md:px-6">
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
              <span className="hidden sm:inline">
                {language === "ar" ? "جميع الأقسام" : "All Categories"}
              </span>
              <span className="sm:hidden">{language === "ar" ? "الأقسام" : "All"}</span>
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

        <div className="px-4 pt-3 md:px-6 md:pt-6">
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

          {/* Location Filter */}
          {isHome && (
            <div className="mb-4 flex justify-center">
              <LocationFilter onFilterChange={setLocationFilter} />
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
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Home sections */}
          {!isLoading && isHome && (
            <div className="space-y-6 md:space-y-8">
              {/* Recently Viewed */}
              {recentlyViewed.length > 0 && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Eye className="h-5 w-5 text-amber-500" />
                      <h2 className="text-lg font-semibold text-foreground">
                        {language === "ar" ? "شاهدت مؤخراً" : "Recently Viewed"}
                      </h2>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                    {recentlyViewed.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </section>
              )}

              {/* Trending Now */}
              {trendingProducts.length > 0 && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Flame className="h-5 w-5 text-orange-500" />
                      <h2 className="text-lg font-semibold text-foreground">
                        {language === "ar" ? "الأكثر رواجاً الآن" : "Trending Now"}
                      </h2>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 gap-0.5 px-2 text-xs text-primary">
                      {language === "ar" ? "الكل" : "See all"} <ChevronEnd className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                    {trendingProducts.slice(0, 4).map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </section>
              )}

              {/* Nearby */}
              {nearbyProducts.length > 0 && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      <h2 className="text-lg font-semibold text-foreground">{t("nearbyListings")}</h2>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 gap-0.5 px-2 text-xs text-primary">
                      {language === "ar" ? "الكل" : "See all"} <ChevronEnd className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                    {nearbyProducts.slice(0, 8).map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </section>
              )}

              {/* All listings */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">
                    {language === "ar" ? "أحدث الإعلانات" : "Latest Listings"}
                  </h2>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                    {products.length} {t("ads")}
                  </span>
                </div>
                {products.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                    {products.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                ) : (
                  <EmptyState type="products" language={language as any} />
                )}
              </section>
            </div>
          )}

          {/* Search / Category filtered results */}
          {!isLoading && !isHome && (
            <>
              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                  {filteredProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                <EmptyState type="products" language={language as any} />
              )}
            </>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
