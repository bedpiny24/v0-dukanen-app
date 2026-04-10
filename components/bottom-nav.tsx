"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, PlusCircle, MessageCircle, User } from "lucide-react"
import { useLanguage } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export function BottomNav() {
  const pathname = usePathname()
  const { t, dir, isHydrated } = useLanguage()
  const safeDir = isHydrated ? dir : "ltr"

  const navItems = [
    { href: "/", icon: Home, label: t("home") },
    { href: "/sell", icon: PlusCircle, label: t("sell") },
    { href: "/chat", icon: MessageCircle, label: t("chat") },
    { href: "/profile", icon: User, label: t("profile") },
  ]

  return (
    <nav
      dir={safeDir}
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card pb-safe"
    >
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-2 text-xs font-medium transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "h-6 w-6",
                  isActive && "fill-primary/20"
                )}
              />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
