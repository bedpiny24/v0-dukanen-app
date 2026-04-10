"use client"

import Image from "next/image"
import Link from "next/link"
import { MapPin, BadgeCheck } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n"
import type { Product } from "@/lib/store"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { language, t, dir, isHydrated } = useLanguage()
  const safeDir = isHydrated ? dir : "ltr"

  const title = language === "ar" && product.titleAr ? product.titleAr : product.title
  const cityName = t(product.location.city as keyof typeof import("@/lib/i18n").translations.en)
  const neighborhoodName = t(product.location.neighborhood as keyof typeof import("@/lib/i18n").translations.en)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(language === "ar" ? "ar-SD" : "en-SS").format(price)
  }

  return (
    <Link href={`/product/${product.id}`}>
      <Card className="overflow-hidden border-border bg-card transition-shadow hover:shadow-md">
        <div className="relative aspect-square">
          <Image
            src={product.image}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          {product.isVerified && (
            <div className="absolute top-2 end-2 rounded-full bg-primary p-1">
              <BadgeCheck className="h-4 w-4 text-primary-foreground" />
            </div>
          )}
        </div>
        <CardContent className="p-3" dir={safeDir}>
          <h3 className="line-clamp-1 text-sm font-medium text-card-foreground">
            {title}
          </h3>
          <p className="mt-1 text-base font-bold text-primary">
            {formatPrice(product.price)} {t("currency")}
          </p>
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="line-clamp-1">
              {neighborhoodName}, {cityName}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
