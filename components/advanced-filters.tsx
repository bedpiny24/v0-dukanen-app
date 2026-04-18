"use client"

import { useState } from "react"
import { ChevronDown, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

export interface ProductFilters {
  priceMin?: number
  priceMax?: number
  condition?: string[]
  dateRange?: "all" | "today" | "week" | "month"
  verified?: boolean
}

interface ProductFiltersProps {
  onFiltersChange: (filters: ProductFilters) => void
  language?: "en" | "ar"
}

export function AdvancedFilters({ onFiltersChange, language = "en" }: ProductFiltersProps) {
  const isArabic = language === "ar"
  
  const [priceMin, setPriceMin] = useState(0)
  const [priceMax, setPriceMax] = useState(5000000)
  const [selectedConditions, setSelectedConditions] = useState<string[]>([])
  const [dateRange, setDateRange] = useState<"all" | "today" | "week" | "month">("all")
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const conditions = [
    { value: "new", labelEn: "Brand New", labelAr: "جديد تماماً" },
    { value: "used", labelEn: "Used", labelAr: "مستخدم" },
    { value: "refurbished", labelEn: "Refurbished", labelAr: "معاد تجهيز" },
  ]

  const dateRanges = [
    { value: "all", labelEn: "All time", labelAr: "جميع الأوقات" },
    { value: "today", labelEn: "Today", labelAr: "اليوم" },
    { value: "week", labelEn: "This week", labelAr: "هذا الأسبوع" },
    { value: "month", labelEn: "This month", labelAr: "هذا الشهر" },
  ]

  const handleApplyFilters = () => {
    const filters: ProductFilters = {
      priceMin,
      priceMax,
      condition: selectedConditions.length > 0 ? selectedConditions : undefined,
      dateRange: dateRange !== "all" ? dateRange : undefined,
      verified: verifiedOnly || undefined,
    }
    onFiltersChange(filters)
    setIsOpen(false)
  }

  const handleReset = () => {
    setPriceMin(0)
    setPriceMax(5000000)
    setSelectedConditions([])
    setDateRange("all")
    setVerifiedOnly(false)
    onFiltersChange({})
  }

  const activeFiltersCount = [
    selectedConditions.length > 0 ? 1 : 0,
    dateRange !== "all" ? 1 : 0,
    verifiedOnly ? 1 : 0,
    priceMin > 0 || priceMax < 5000000 ? 1 : 0,
  ].reduce((a, b) => a + b, 0)

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2" size="sm">
          <ChevronDown className="h-4 w-4" />
          {isArabic ? "المرشحات" : "Filters"}
          {activeFiltersCount > 0 && (
            <span className="ms-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="max-w-sm">
        <SheetHeader>
          <SheetTitle>{isArabic ? "المرشحات المتقدمة" : "Advanced Filters"}</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 py-6">
          {/* Price Range */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">{isArabic ? "نطاق السعر" : "Price Range"}</Label>
            <Slider
              min={0}
              max={5000000}
              step={10000}
              value={[priceMin, priceMax]}
              onValueChange={(v) => {
                setPriceMin(v[0])
                setPriceMax(v[1])
              }}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{priceMin.toLocaleString()} SSP</span>
              <span>{priceMax.toLocaleString()} SSP</span>
            </div>
          </div>

          {/* Condition */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">{isArabic ? "الحالة" : "Condition"}</Label>
            <div className="space-y-2">
              {conditions.map((cond) => (
                <div key={cond.value} className="flex items-center gap-2">
                  <Checkbox
                    id={cond.value}
                    checked={selectedConditions.includes(cond.value)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedConditions([...selectedConditions, cond.value])
                      } else {
                        setSelectedConditions(selectedConditions.filter((c) => c !== cond.value))
                      }
                    }}
                  />
                  <Label htmlFor={cond.value} className="cursor-pointer font-normal">
                    {isArabic ? cond.labelAr : cond.labelEn}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">{isArabic ? "تاريخ النشر" : "Posted"}</Label>
            <div className="space-y-2">
              {dateRanges.map((range) => (
                <div key={range.value} className="flex items-center gap-2">
                  <input
                    type="radio"
                    id={`date-${range.value}`}
                    name="dateRange"
                    value={range.value}
                    checked={dateRange === range.value}
                    onChange={(e) => setDateRange(e.target.value as any)}
                    className="cursor-pointer"
                  />
                  <Label htmlFor={`date-${range.value}`} className="cursor-pointer font-normal">
                    {isArabic ? range.labelAr : range.labelEn}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Sellers */}
          <div className="flex items-center gap-2">
            <Checkbox
              id="verified"
              checked={verifiedOnly}
              onCheckedChange={(checked) => setVerifiedOnly(checked as boolean)}
            />
            <Label htmlFor="verified" className="cursor-pointer font-normal">
              {isArabic ? "بائعون موثوقون فقط" : "Verified sellers only"}
            </Label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 border-t pt-6">
          <Button variant="outline" onClick={handleReset} className="flex-1">
            {isArabic ? "إعادة تعيين" : "Reset"}
          </Button>
          <Button onClick={handleApplyFilters} className="flex-1">
            {isArabic ? "تطبيق" : "Apply"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
