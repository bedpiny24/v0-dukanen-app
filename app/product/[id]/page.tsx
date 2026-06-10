"use client"

import { use, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Phone,
  MessageCircle,
  Share2,
  MapPin,
  BadgeCheck,
  Eye,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { BottomNav } from "@/components/bottom-nav"
import { ProductCard } from "@/components/product-card"
import { OfferButton } from "@/components/offer-button"
import { ReviewsDisplay } from "@/components/reviews-display"
import { ReviewForm } from "@/components/review-form"
import { useLanguage, type TranslationKey } from "@/lib/i18n"
import { useApp } from "@/lib/store"
import { addRecentlyViewed } from "@/lib/recently-viewed"
import * as dbService from "@/lib/database"

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const { t, dir, language, isHydrated } = useLanguage()
  const { getProductById, products } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const product = getProductById(id)

  // Track product view
  useEffect(() => {
    if (product) {
      addRecentlyViewed(product.id)
      // Optionally track in database
      dbService.incrementProductViews(product.id).catch(() => {
        // Silently fail - don't disrupt user experience
      })
    }
  }, [product, id])

  if (!product) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>{language === "ar" ? "المنتج غير موجود" : "Product not found"}</p>
      </div>
    )
  }

  const title = language === "ar" && product.titleAr ? product.titleAr : product.title
  const description =
    language === "ar" && product.descriptionAr
      ? product.descriptionAr
      : product.description
  const cityName = t(product.location.city as TranslationKey)
  const neighborhoodName = t(
    product.location.neighborhood as TranslationKey
  )

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(language === "ar" ? "ar-SD" : "en-SS").format(price)
  }

  const handleCall = () => {
    window.location.href = `tel:${product.sellerPhone}`
  }

  const handleWhatsAppShare = () => {
    const text = `${title} - ${formatPrice(product.price)} ${t("currency")}\n${window.location.href}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank")
  }

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4)

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  return (
    <div className="min-h-screen bg-background pb-24" dir={safeDir}>
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-card px-4 py-3 pt-safe">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="shrink-0"
        >
          <BackArrow className="h-5 w-5" />
        </Button>
        <h1 className="line-clamp-1 flex-1 text-lg font-semibold">{title}</h1>
        <Button variant="ghost" size="icon" onClick={handleWhatsAppShare}>
          <Share2 className="h-5 w-5" />
        </Button>
      </header>

      <main className="mx-auto max-w-lg">
        <div className="relative aspect-square w-full">
          <Image
            src={product.image}
            alt={title}
            fill
            className="object-cover"
            priority
          />
        </div>

        <div className="px-4 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h2 className="text-xl font-bold text-foreground">{title}</h2>
              <p className="mt-1 text-2xl font-bold text-primary">
                {formatPrice(product.price)} {t("currency")}
              </p>
            </div>
            {product.isVerified && (
              <div className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-primary">
                <BadgeCheck className="h-4 w-4" />
                <span className="text-xs font-medium">{t("verifiedSeller")}</span>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 text-primary" />
            <span>
              {neighborhoodName}, {cityName}
            </span>
          </div>

          <Card className="mt-4 border-border">
            <CardContent className="p-4">
              <h3 className="font-semibold text-foreground">{t("description")}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                {description}
              </p>
            </CardContent>
          </Card>

          <Card className="mt-4 border-border">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <span className="text-lg font-bold text-primary">
                  {product.sellerName.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground">{product.sellerName}</p>
                <p className="text-sm text-muted-foreground">{product.sellerPhone}</p>
              </div>
              {product.isVerified && <BadgeCheck className="h-5 w-5 text-primary" />}
            </CardContent>
          </Card>

          <div className="mt-4 flex gap-3">
            <Button
              onClick={handleCall}
              className="flex-1 gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              size="lg"
            >
              <Phone className="h-5 w-5" />
              {t("callSeller")}
            </Button>
            <Link href={`/chat/${product.sellerId}?product=${product.id}`} className="flex-1">
              <Button
                variant="outline"
                className="w-full gap-2 border-primary text-primary hover:bg-primary/10"
                size="lg"
              >
                <MessageCircle className="h-5 w-5" />
                {t("chatWithSeller")}
              </Button>
            </Link>
          </div>

          <OfferButton
            productTitle={title}
            listingPrice={product.price}
            sellerName={product.sellerName}
            sellerPhone={product.sellerPhone}
            className="mt-3 w-full"
          />

          <Button
            variant="ghost"
            className="mt-3 w-full gap-2 text-muted-foreground"
            onClick={handleWhatsAppShare}
          >
            <Share2 className="h-4 w-4" />
            {t("shareViaWhatsApp")}
          </Button>

          {relatedProducts.length > 0 && (
            <section className="mt-8">
              <h3 className="mb-3 text-lg font-semibold text-foreground">
                {t("nearbyListings")}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {/* Reviews Section */}
          <section className="mt-8">
            <h3 className="mb-4 text-lg font-semibold text-foreground">
              {language === "ar" ? "التقييمات" : "Reviews"}
            </h3>

            {/* Mock reviews data - in production, this would come from the database */}
            <ReviewsDisplay
              reviews={[
                {
                  id: "1",
                  rating: 5,
                  comment: language === "ar" ? "منتج ممتاز جداً، موصى به بشدة!" : "Excellent product, highly recommended!",
                  reviewer: { name: "Ahmed" },
                  createdAt: new Date(Date.now() - 86400000),
                },
                {
                  id: "2",
                  rating: 4,
                  comment: language === "ar" ? "جودة عالية لكن السعر مرتفع قليلاً" : "Good quality but a bit pricey",
                  reviewer: { name: "Sarah" },
                  createdAt: new Date(Date.now() - 172800000),
                },
              ]}
              averageRating={4.5}
              totalReviews={2}
            />

            {/* Review Form */}
            <div className="mt-6">
              <ReviewForm
                productId={product.id}
                onSubmit={async (rating, comment) => {
                  // Mock submission - in production, send to your API
                  console.log("Review submitted:", { productId: product.id, rating, comment })
                  // Optionally show a success toast
                }}
              />
            </div>
          </section>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
