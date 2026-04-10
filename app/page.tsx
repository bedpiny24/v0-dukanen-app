"use client"

import { useState, useMemo } from "react"
import Image from "next/image"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { CategoryBar } from "@/components/category-bar"
import { ProductCard } from "@/components/product-card"
import { useLanguage } from "@/lib/i18n"
import { useApp } from "@/lib/store"

export default function HomePage() {
  const { t, dir, isHydrated } = useLanguage()
  const { products, getNearbyProducts, searchProducts } = useApp()
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const safeDir = isHydrated ? dir : "ltr"

  const filteredProducts = useMemo(() => {
    let result = searchQuery ? searchProducts(searchQuery) : products

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category === selectedCategory)
    }

    return result
  }, [products, selectedCategory, searchQuery, searchProducts])

  const nearbyProducts = getNearbyProducts()

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header onSearch={setSearchQuery} />

      <main className="mx-auto max-w-lg px-4 py-4" dir={safeDir}>
        {filteredProducts.length === 0 && !searchQuery && (
          <div className="mb-6 flex justify-center rounded-lg bg-gradient-to-b from-primary/10 to-secondary/10 py-8">
            <Image
              src="/dukanen-logo.svg"
              alt="Dukanen"
              width={200}
              height={80}
              className="h-auto w-48"
              priority
            />
          </div>
        )}

        <CategoryBar selected={selectedCategory} onSelect={setSelectedCategory} />

        {!searchQuery && nearbyProducts.length > 0 && (
          <section className="mt-4">
            <h2 className="mb-3 text-lg font-semibold text-foreground">
              {t("nearbyListings")}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {nearbyProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-6">
          {searchQuery && (
            <p className="mb-3 text-sm text-muted-foreground">
              {filteredProducts.length} results for &ldquo;{searchQuery}&rdquo;
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-lg font-medium text-muted-foreground">
                No products found
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try adjusting your search or filters
              </p>
            </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  )
}
