"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { MapPin, BadgeCheck, Heart, Crown, Star, Shield, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useLanguage, type TranslationKey } from "@/lib/i18n"
import { useApp, type Product, type PremiumTier } from "@/lib/store"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  product: Product
  showFavorite?: boolean
}

const premiumConfig: Record<Exclude<PremiumTier, null>, { label: string; bg: string; icon: typeof Crown }> = {
  vip_gold:   { label: "VIP GOLD",   bg: "bg-amber-500",   icon: Crown  },
  diamond:    { label: "DIAMOND",    bg: "bg-cyan-500",     icon: Star   },
  vip:        { label: "VIP",        bg: "bg-purple-600",   icon: Star   },
  enterprise: { label: "ENTERPRISE", bg: "bg-emerald-700",  icon: Shield },
  premium:    { label: "PREMIUM",    bg: "bg-blue-600",     icon: Star   },
}

const conditionConfig = {
  new:          { en: "New",    ar: "جديد",    cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  used:         { en: "Used",   ar: "مستعمل", cls: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" },
  refurbished:  { en: "Refurb", ar: "مجدد",   cls: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400" },
}

function timeAgo(date: Date | string | undefined, lang: string): string {
  const timestamp = date ? new Date(date).getTime() : Date.now()
  const diff = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (diff < 60)   return lang === "ar" ? "الآن"       : "Just now"
  if (diff < 3600) return lang === "ar" ? `${Math.floor(diff/60)} د`  : `${Math.floor(diff/60)}m`
  if (diff < 86400)return lang === "ar" ? `${Math.floor(diff/3600)} س` : `${Math.floor(diff/3600)}h`
  return lang === "ar" ? `${Math.floor(diff/86400)} ي`  : `${Math.floor(diff/86400)}d`
}

export function ProductCard({ product, showFavorite = true }: ProductCardProps) {
  const { language, t, dir, isHydrated } = useLanguage()
  const { toggleFavorite, isFavorite } = useApp()
  const [imgLoaded, setImgLoaded] = useState(false)
  const safeDir = isHydrated ? dir : "ltr"

  const title      = language === "ar" && product.titleAr ? product.titleAr : product.title
  const productLocation = product.location ?? { city: "juba", neighborhood: "" }
  const cityLabel  = t(productLocation.city as TranslationKey)
  const nbLabel    = productLocation.neighborhood
    ? t(productLocation.neighborhood as TranslationKey)
    : ""
  // Format: "Juba • Munuki" (city first, bullet separator, neighborhood second)
  const location   = nbLabel ? `${cityLabel} • ${nbLabel}` : cityLabel

  const formatPrice = (n: number) =>
    new Intl.NumberFormat(language === "ar" ? "ar-SD" : "en-SS").format(n)

  const fav      = isFavorite(product.id)
  const tier     = product.premiumTier
  const premium  = tier ? premiumConfig[tier] : null
  const PIcon    = premium?.icon
  const cond     = product.condition ? conditionConfig[product.condition] : null

  const onHeart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleFavorite(product.id)
  }

  return (
    <Link href={`/product/${product.id}`} className="tap-highlight block">
      <article className={cn(
        "group relative overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm transition-all duration-200",
        "hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]",
        (product.isActive === false || (product as Product & { is_active?: boolean }).is_active === false) && "opacity-60",
        product.isActive !== false && (product as Product & { is_active?: boolean }).is_active !== false && "opacity-100",
        tier === "vip_gold" || tier === "diamond"
          ? "border-amber-300/60 ring-1 ring-amber-200/50"
          : "border-border"
      )}>
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          {!imgLoaded && <div className="skeleton absolute inset-0" />}
          <Image
            src={product.image}
            alt={title}
            fill
            className={cn(
              "product-image-zoom object-cover transition-opacity duration-300",
              imgLoaded ? "opacity-100" : "opacity-0"
            )}
            sizes="(max-width: 640px) 50vw, 33vw"
            onLoad={() => setImgLoaded(true)}
          />

          {/* Favorite */}
          {showFavorite && (
            <button
              onClick={onHeart}
              aria-label={fav ? t("removeFromFavorites") : t("addToFavorites")}
              className={cn(
                "absolute end-2 top-2 flex h-8 w-8 items-center justify-center rounded-full shadow-sm",
                "bg-white/80 backdrop-blur-sm transition-all active:scale-90",
                fav ? "bg-red-50" : ""
              )}
            >
              <Heart className={cn(
                "h-4 w-4 transition-colors",
                fav ? "fill-red-500 text-red-500" : "text-gray-500"
              )} />
            </button>
          )}

          {/* Verified seller dot */}
          {product.isVerified && (
            <span className="absolute start-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary shadow">
              <BadgeCheck className="h-3.5 w-3.5 text-primary-foreground" />
            </span>
          )}

          {/* Premium badge ribbon */}
          {premium && PIcon && (
            <span className={cn(
              "absolute bottom-2 start-2 flex items-center gap-0.5 rounded-sm px-1.5 py-0.5",
              "text-[10px] font-bold text-white shadow",
              premium.bg
            )}>
              <PIcon className="h-2.5 w-2.5" />
              {premium.label}
            </span>
          )}

          {/* Condition chip */}
          {cond && (
            <span className={cn(
              "absolute bottom-2 end-2 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold",
              cond.cls
            )}>
              {language === "ar" ? cond.ar : cond.en}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-3" dir={safeDir}>
          {/* Price (bold, prominent, branded green) */}
          <p className="text-base font-bold leading-tight text-primary md:text-lg">
            {formatPrice(product.price)}
            <span className="ms-1 text-xs font-semibold text-primary/80">{t("currency")}</span>
          </p>

          {/* Title (max 2 lines, ellipsis) */}
          <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-foreground">
            {title}
          </h3>
          <span className="mt-1 inline-flex rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">
            {product.category}
          </span>

          {/* Location + Time */}
          <div className="mt-2 flex items-center justify-between gap-1.5">
            <span className="flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{location}</span>
            </span>
            <span className="flex shrink-0 items-center gap-0.5 text-[11px] text-muted-foreground">
              <Clock className="h-3 w-3" />
              {timeAgo(product.createdAt, language)}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}

/* Skeleton card for loading state */
export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="skeleton aspect-square" />
      <div className="space-y-2 p-2.5">
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
    </div>
  )
}
