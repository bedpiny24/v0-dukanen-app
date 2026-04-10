"use client"

import { Smartphone, UtensilsCrossed, Shirt, Wheat, Wrench, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const categoryIcons = {
  all: LayoutGrid,
  electronics: Smartphone,
  food: UtensilsCrossed,
  fashion: Shirt,
  agriculture: Wheat,
  services: Wrench,
} as const

interface CategoryBarProps {
  selected: string
  onSelect: (category: string) => void
}

export function CategoryBar({ selected, onSelect }: CategoryBarProps) {
  const { t, dir, isHydrated } = useLanguage()
  const safeDir = isHydrated ? dir : "ltr"

  const categories = [
    { key: "all", label: t("all") },
    { key: "electronics", label: t("electronics") },
    { key: "food", label: t("food") },
    { key: "fashion", label: t("fashion") },
    { key: "agriculture", label: t("agriculture") },
    { key: "services", label: t("services") },
  ]

  return (
    <div
      dir={safeDir}
      className="flex gap-2 overflow-x-auto py-2 scrollbar-none"
    >
      {categories.map((category) => {
        const Icon = categoryIcons[category.key as keyof typeof categoryIcons]
        const isSelected = selected === category.key
        return (
          <Button
            key={category.key}
            variant={isSelected ? "default" : "outline"}
            size="sm"
            onClick={() => onSelect(category.key)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full px-4",
              isSelected
                ? "bg-primary text-primary-foreground"
                : "border-border bg-card text-card-foreground hover:bg-muted"
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{category.label}</span>
          </Button>
        )
      })}
    </div>
  )
}
