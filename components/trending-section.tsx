"use client"

import Image from "next/image"
import Link from "next/link"
import { MapPin, BadgeCheck, Crown, Star, Flame, Shield } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/lib/i18n"
import type { Product } from "@/lib/store"

// Premium tier badges like Jiji
type PremiumTier = "vip_gold" | "vip" | "premium" | "diamond" | "enterprise" | null

interface TrendingProductProps {
  product: Product & { 
    premiumTier?: PremiumTier
    condition?: "new" | "used" | "refurbished"
    hasVerifiedId?: boolean
  }
}

const premiumBadges = {
  vip_gold: { label: "VIP GOLD", color: "bg-amber-500 text-white", icon: Crown },
  vip: { label: "VIP", color: "bg-purple-600 text-white", icon: Star },
  premium: { label: "PREMIUM", color: "bg-blue-600 text-white", icon: Star },
  diamond: { label: "DIAMOND", color: "bg-cyan-500 text-white", icon: Star },
  enterprise: { label: "ENTERPRISE", color: "bg-emerald-600 text-white", icon: Shield },
}

const conditionLabels = {
  new: { en: "Brand New", ar: "جديد" },
  used: { en: "Used", ar: "مستعمل" },
  refurbished: { en: "Refurbished", ar: "مجدد" },
}

export function TrendingProductCard({ product }: TrendingProductProps) {
  const { language, t, dir, isHydrated } = useLanguage()
  const safeDir = isHydrated ? dir : "ltr"

  const title = language === "ar" && product.titleAr ? product.titleAr : product.title
  const cityName = t(product.location.city as keyof typeof import("@/lib/i18n").translations.en)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(language === "ar" ? "ar-SD" : "en-SS").format(price)
  }

  const premiumTier = product.premiumTier
  const premiumBadge = premiumTier ? premiumBadges[premiumTier] : null
  const PremiumIcon = premiumBadge?.icon

  return (
    <Link href={`/product/${product.id}`}>
      <Card className="group overflow-hidden border-border bg-card transition-all hover:shadow-lg">
        <div className="relative aspect-square">
          <Image
            src={product.image}
            alt={title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          
          {/* Premium badge */}
          {premiumBadge && PremiumIcon && (
            <div className={`absolute bottom-2 end-2 flex items-center gap-1 rounded px-2 py-1 text-xs font-bold ${premiumBadge.color}`}>
              <PremiumIcon className="h-3 w-3" />
            </div>
          )}

          {/* Verified seller badge */}
          {product.isVerified && (
            <div className="absolute top-2 end-2 rounded-full bg-primary p-1.5 shadow-md">
              <BadgeCheck className="h-4 w-4 text-primary-foreground" />
            </div>
          )}

          {/* Verified ID badge */}
          {product.hasVerifiedId && (
            <Badge className="absolute top-2 start-2 bg-green-600 text-white text-xs">
              {language === "ar" ? "هوية موثقة" : "Verified ID"}
            </Badge>
          )}
        </div>
        
        <CardContent className="p-3" dir={safeDir}>
          {/* Price */}
          <p className="text-lg font-bold text-primary">
            {formatPrice(product.price)} {t("currency")}
          </p>
          
          {/* Title */}
          <h3 className="mt-1 line-clamp-2 text-sm font-medium text-card-foreground leading-tight">
            {title}
          </h3>
          
          {/* Description snippet */}
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
            {language === "ar" && product.descriptionAr ? product.descriptionAr : product.description}
          </p>
          
          {/* Condition badge */}
          {product.condition && (
            <Badge variant="secondary" className="mt-2 text-xs">
              {language === "ar" ? conditionLabels[product.condition].ar : conditionLabels[product.condition].en}
            </Badge>
          )}
          
          {/* Location */}
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="line-clamp-1">{cityName}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

interface TrendingSectionProps {
  products: (Product & { premiumTier?: PremiumTier; condition?: "new" | "used" | "refurbished"; hasVerifiedId?: boolean })[]
}

export function TrendingSection({ products }: TrendingSectionProps) {
  const { t, dir, isHydrated } = useLanguage()
  const safeDir = isHydrated ? dir : "ltr"

  if (products.length === 0) return null

  return (
    <section className="mt-6" dir={safeDir}>
      <div className="mb-4 flex items-center gap-2">
        <Flame className="h-5 w-5 text-orange-500" />
        <h2 className="text-lg font-bold text-foreground">
          {t("trending") || "Trending"}
        </h2>
      </div>
      
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <TrendingProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
