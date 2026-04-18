"use client"

import Link from "next/link"
import { ChevronRight, Home } from "lucide-react"
import { cn } from "@/lib/utils"

interface BreadcrumbItem {
  label: string
  href?: string
  active?: boolean
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  language?: "en" | "ar"
  className?: string
}

/**
 * Breadcrumb Navigation Component
 * Shows the current page hierarchy
 */
export function Breadcrumb({
  items,
  language = "en",
  className,
}: BreadcrumbProps) {
  const isArabic = language === "ar"

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
         "flex items-center gap-1 text-sm",
        className
      )}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {/* Home link */}
      <Link
        href="/"
        className="flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
      >
        <Home className="h-4 w-4" />
        <span className="sr-only">{isArabic ? "الصفحة الأولى" : "Home"}</span>
      </Link>

      {/* Items */}
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-1">
          <ChevronRight className={cn(
            "h-4 w-4 text-muted-foreground",
            isArabic && "rotate-180"
          )} />

          {item.href && !item.active ? (
            <Link
              href={item.href}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ) : (
            <span
              className={cn(
                "transition-colors",
                item.active
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  )
}
