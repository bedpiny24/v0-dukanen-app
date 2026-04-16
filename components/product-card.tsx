"use client"

import Image from "next/image"
import Link from "next/link"
import { MapPin, BadgeCheck, Heart, Crown, Star, Shield } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"
import { useApp, type Product, type PremiumTier } from "@/lib/store"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  product: Product
  showFavorite?: boolean
}

const premiumBadges: Record<Exclude<PremiumTier, null>, { label: string; color: string; icon: typeof Crown }> = {
  vip_gold: { label: "VIP", color: "bg-amber-500", icon: Crown },
  vip: { label: "VIP", color: "bg-purple-600", icon: Star },
  premium: { label: "PRO", color: "bg-blue-600", icon: Star },
  diamond: { label: "TOP", color: "bg-cyan-500", icon: Star },
  enterprise: { label: "BIZ", color: "bg-emerald-600", icon: Shield },
}

const conditionLabels = {
  new: { en: "New", ar: "جديد", color: "bg-green-100 text-green-800" },
  used: { en: "Used", ar: "مستعمل", color: "bg-gray-100 text-gray-800" },
  refurbished: { en: "Refurb", ar: "مجدد", color: "bg-blue-100 text-blue-800" },
}

export function ProductCard({ product, showFavorite = true }: ProductCardProps) {
  const { language, t, dir, isHydrated } = useLanguage()
  const { toggleFavorite, isFavorite } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const title = language === "ar" && product.titleAr ? product.titleAr : product.title
  const cityName = t(product.location.city as keyof typeof import("@/lib/i18n").translations.en)
  const neighborhoodName = product.location.neighborhood 
    ? t(product.location.neighborhood as keyof typeof import("@/lib/i18n").translations.en)
    : ""

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(language === "ar" ? "ar-SD" : "en-SS").format(price)
  }

  const favorite = isFavorite(product.id)
  const premiumTier = product.premiumTier
  const premiumBadge = premiumTier ? premiumBadges[premiumTier] : null
  const PremiumIcon = premiumBadge?.icon

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleFavorite(product.id)
  }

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
          
          {/* Favorite button */}
          {showFavorite && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleFavoriteClick}
              className={cn(
                "absolute top-2 end-2 h-8 w-8 rounded-full bg-white/80 shadow-sm backdrop-blur-sm transition-all hover:bg-white",
                favorite && "bg-red-50 hover:bg-red-100"
              )}
            >
              <Heart 
                className={cn(
                  "h-4 w-4 transition-colors",
                  favorite ? "fill-red-500 text-red-500" : "text-gray-600"
                )} 
              />
            </Button>
          )}

          {/* Verified badge */}
          {product.isVerified && (
            <div className="absolute top-2 start-2 rounded-full bg-primary p-1.5 shadow-md">
              <BadgeCheck className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
          )}

          {/* Premium tier badge */}
          {premiumBadge && PremiumIcon && (
            <div className={cn(
              "absolute bottom-2 start-2 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold text-white shadow-md",
              premiumBadge.color
            )}>
              <PremiumIcon className="h-3 w-3" />
              <span>{premiumBadge.label}</span>
            </div>
          )}

          {/* Condition badge */}
          {product.condition && (
            <Badge 
              variant="secondary" 
              className={cn(
                "absolute bottom-2 end-2 text-[10px] font-medium",
                conditionLabels[product.condition].color
              )}
            >
              {language === "ar" ? conditionLabels[product.condition].ar : conditionLabels[product.condition].en}
            </Badge>
          )}
        </div>
        
        <CardContent className="p-3" dir={safeDir}>
          {/* Price */}
          <p className="text-base font-bold text-primary">
            {formatPrice(product.price)} {t("currency")}
          </p>
          
          {/* Title */}
          <h3 className="mt-1 line-clamp-2 text-sm font-medium text-card-foreground leading-tight">
            {title}
          </h3>
          
          {/* Location */}
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="line-clamp-1">
              {neighborhoodName ? `${neighborhoodName}, ` : ""}{cityName}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
