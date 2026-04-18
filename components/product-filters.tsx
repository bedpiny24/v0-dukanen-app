"use client"

import { useState } from "react"
import { Sliders, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { useLanguage } from "@/lib/i18n"

export interface FilterOptions {
  priceRange: [number, number]
  conditions: ("new" | "used" | "refurbished")[]
  verifiedOnly: boolean
  premiumOnly: boolean
}

interface ProductFiltersProps {
  filters: FilterOptions
  onFiltersChange: (filters: FilterOptions) => void
}

const MAX_PRICE = 100000000

export function ProductFilters({ filters, onFiltersChange }: ProductFiltersProps) {
  const { t, language, dir, isHydrated } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const safeDir = isHydrated ? dir : "ltr"

  const handlePriceChange = (range: [number, number]) => {
    onFiltersChange({ ...filters, priceRange: range })
  }

  const handleConditionToggle = (condition: "new" | "used" | "refurbished") => {
    const newConditions = filters.conditions.includes(condition)
      ? filters.conditions.filter((c) => c !== condition)
      : [...filters.conditions, condition]
    onFiltersChange({ ...filters, conditions: newConditions })
  }

  const hasActiveFilters =
    filters.priceRange[0] !== 0 ||
    filters.priceRange[1] !== MAX_PRICE ||
    filters.conditions.length > 0 ||
    filters.verifiedOnly ||
    filters.premiumOnly

  const handleReset = () => {
    onFiltersChange({
      priceRange: [0, MAX_PRICE],
      conditions: [],
      verifiedOnly: false,
      premiumOnly: false,
    })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(language === "ar" ? "ar-SD" : "en-SS", {
      style: "currency",
      currency: "SSP",
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          aria-label={t("filter") || "Filter"}
        >
          <Sliders className="h-4 w-4" />
          {language === "ar" ? "تصفية" : "Filter"}
          {hasActiveFilters && (
            <span className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              {
                (filters.conditions.length || 0) +
                (filters.priceRange[0] !== 0 || filters.priceRange[1] !== MAX_PRICE ? 1 : 0) +
                (filters.verifiedOnly ? 1 : 0) +
                (filters.premiumOnly ? 1 : 0)
              }
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full max-w-sm" dir={safeDir}>
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle>{language === "ar" ? "تصفية النتائج" : "Filter Products"}</SheetTitle>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
                {language === "ar" ? "إعادة تعيين" : "Reset"}
              </Button>
            )}
          </div>
          <SheetDescription>
            {language === "ar" ? "حدد المعايير المطلوبة" : "Refine your search results"}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 py-4">
          {/* Price Range */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground">{t("price")}</h3>
            <Slider
              value={filters.priceRange}
              onValueChange={(v) => handlePriceChange([v[0], v[1]])}
              min={0}
              max={MAX_PRICE}
              step={100000}
              className="w-full"
              aria-label="Price range"
            />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{formatPrice(filters.priceRange[0])}</span>
              <span>—</span>
              <span>{formatPrice(filters.priceRange[1])}</span>
            </div>
          </div>

          {/* Condition */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground">{t("condition")}</h3>
            <div className="flex flex-col gap-2">
              {(["new", "used", "refurbished"] as const).map((cond) => (
                <label key={cond} className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={filters.conditions.includes(cond)}
                    onCheckedChange={() => handleConditionToggle(cond)}
                    aria-label={`Filter by ${cond}`}
                  />
                  <span className="text-sm text-card-foreground capitalize">
                    {cond === "new" && (language === "ar" ? "جديد" : "Brand New")}
                    {cond === "used" && (language === "ar" ? "مستعمل" : "Used")}
                    {cond === "refurbished" && (language === "ar" ? "مجدد" : "Refurbished")}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Verified Seller */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground">{t("premiumSeller")}</h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={filters.verifiedOnly}
                onCheckedChange={(checked) =>
                  onFiltersChange({ ...filters, verifiedOnly: !!checked })
                }
                aria-label="Show verified sellers only"
              />
              <span className="text-sm text-card-foreground">
                {language === "ar" ? "بائعون موثقون فقط" : "Verified sellers only"}
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={filters.premiumOnly}
                onCheckedChange={(checked) =>
                  onFiltersChange({ ...filters, premiumOnly: !!checked })
                }
                aria-label="Show premium listings only"
              />
              <span className="text-sm text-card-foreground">
                {language === "ar" ? "إعلانات مميزة فقط" : "Premium listings only"}
              </span>
            </label>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
