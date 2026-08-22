"use client"

import Link from "next/link"
import { 
  Smartphone, 
  UtensilsCrossed, 
  Shirt, 
  Wheat, 
  Wrench, 
  Car,
  Home,
  Baby,
  Heart,
  Briefcase,
  PawPrint,
  Hammer
} from "lucide-react"
import { useLanguage, type TranslationKey } from "@/lib/i18n"
import { useApp } from "@/lib/store"

const categoryData = [
  { key: "electronics", icon: Smartphone, color: "bg-blue-500" },
  { key: "vehicles", icon: Car, color: "bg-red-500" },
  { key: "property", icon: Home, color: "bg-emerald-500" },
  { key: "fashion", icon: Shirt, color: "bg-pink-500" },
  { key: "food", icon: UtensilsCrossed, color: "bg-orange-500" },
  { key: "agriculture", icon: Wheat, color: "bg-lime-600" },
  { key: "services", icon: Wrench, color: "bg-purple-500" },
  { key: "health", icon: Heart, color: "bg-rose-500" },
  { key: "jobs", icon: Briefcase, color: "bg-indigo-500" },
  { key: "babies", icon: Baby, color: "bg-cyan-500" },
  { key: "pets", icon: PawPrint, color: "bg-amber-600" },
  { key: "construction", icon: Hammer, color: "bg-slate-600" },
] as const

interface CategoryGridProps {
  onSelect?: (category: string) => void
}

export function CategoryGrid({ onSelect, onSelectCategory }: CategoryGridProps & { onSelectCategory?: (category: string) => void }) {
  const { t, dir, isHydrated } = useLanguage()
  const { products } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const getCategoryCount = (category: string) => {
    if (category === "all") return products.length
    return products.filter(p => p.category === category).length
  }

  return (
    <div 
      dir={safeDir}
      className="grid grid-cols-3 gap-3 sm:grid-cols-4"
    >
      {categoryData.map((category) => {
        const Icon = category.icon
        const count = getCategoryCount(category.key)
        const label = t(category.key as TranslationKey) || category.key
        
        return (
          <button
            type="button"
            key={category.key}
            onClick={() => {
              onSelect?.(category.key)
              onSelectCategory?.(category.key)
            }}
            className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary hover:shadow-md active:scale-95"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-full ${category.color} text-white transition-transform group-hover:scale-110`}>
              <Icon className="h-6 w-6" />
            </div>
            <div className="text-center">
              <p className="text-xs font-medium text-card-foreground line-clamp-1">
                {label}
              </p>
              <p className="text-xs text-muted-foreground">
                {count} {t("ads") || "ads"}
              </p>
            </div>
          </button>
        )
      })}
    </div>
  )
}
