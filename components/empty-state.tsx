"use client"

import Link from "next/link"
import { ShoppingBag, MessageSquare, Heart, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  type: "products" | "favorites" | "conversations"
  language?: "en" | "ar"
}

export function EmptyState({ type, language = "en" }: EmptyStateProps) {
  const isArabic = language === "ar"
  
  const states = {
    products: {
      icon: ShoppingBag,
      titleEn: "No products found",
      titleAr: "لم يتم العثور على منتجات",
      descEn: "Try adjusting your search or filters",
      descAr: "حاول تعديل البحث أو المرشحات",
      actionEn: "Browse all products",
      actionAr: "استعرض جميع المنتجات",
      href: "/",
    },
    favorites: {
      icon: Heart,
      titleEn: "No favorites yet",
      titleAr: "لا توجد منتجات مفضلة",
      descEn: "Add products to your favorites to find them quickly later",
      descAr: "أضف المنتجات إلى المفضلات للعثور عليها لاحقاً",
      actionEn: "Start browsing",
      actionAr: "ابدأ الاستعراض",
      href: "/",
    },
    conversations: {
      icon: MessageSquare,
      titleEn: "No conversations yet",
      titleAr: "لا توجد محادثات",
      descEn: "Message sellers to ask questions about listings",
      descAr: "راسل البائعين لطرح أسئلة حول الإعلانات",
      actionEn: "Browse products",
      actionAr: "استعرض المنتجات",
      href: "/",
    },
  }

  const state = states[type]
  const Icon = state.icon
  const title = isArabic ? state.titleAr : state.titleEn
  const desc = isArabic ? state.descAr : state.descEn
  const action = isArabic ? state.actionAr : state.actionEn

  return (
    <div className="flex min-h-96 flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center">
      <div className="rounded-full bg-primary/10 p-4">
        <Icon className="h-8 w-8 text-primary" />
      </div>
      
      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{desc}</p>
      </div>

      <Link href={state.href} className="mt-2">
        <Button size="sm" className="gap-2">
          {action}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  )
}
