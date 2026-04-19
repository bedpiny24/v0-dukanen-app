"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Plus, MessageCircle, User } from "lucide-react"
import { useLanguage } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export function BottomNav() {
  const pathname = usePathname()
  const { t, dir, isHydrated } = useLanguage()
  const safeDir = isHydrated ? dir : "ltr"

  const leftItems = [
    { href: "/", icon: Home, label: t("home") },
    { href: "/chat", icon: MessageCircle, label: t("chat") },
  ]
  const rightItems = [
    { href: "/favorites", icon: null, label: "" }, // placeholder spacing
    { href: "/profile", icon: User, label: t("profile") },
  ]

  const allItems = [
    { href: "/", icon: Home, label: t("home") },
    { href: "/chat", icon: MessageCircle, label: t("chat") },
    { href: "/sell", icon: null, label: t("sell"), isSell: true },
    { href: "/favorites", icon: null, label: "" },
    { href: "/profile", icon: User, label: t("profile") },
  ]

  return (
    <nav
      dir={safeDir}
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card pb-safe lg:hidden"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex h-[60px] max-w-lg items-center justify-around px-2">
        {/* Home */}
        <NavItem href="/" label={t("home")} icon={Home} active={pathname === "/"} />

        {/* Chat */}
        <NavItem href="/chat" label={t("chat")} icon={MessageCircle} active={pathname.startsWith("/chat")} />

        {/* Sell — floating center button */}
        <Link
          href="/sell"
          className="relative -mt-6 flex flex-col items-center"
          aria-label={t("sell")}
        >
          <span className="sell-btn-shadow flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform active:scale-95">
            <Plus className="h-7 w-7 stroke-[2.5]" />
          </span>
          <span className={cn(
            "mt-1 text-[10px] font-semibold",
            pathname === "/sell" ? "text-primary" : "text-muted-foreground"
          )}>
            {t("sell")}
          </span>
        </Link>

        {/* Favorites (heart) */}
        <NavItem href="/favorites" label={t("favorites")} icon={null} active={pathname === "/favorites"} isHeart />

        {/* Profile */}
        <NavItem href="/profile" label={t("profile")} icon={User} active={pathname === "/profile"} />
      </div>
    </nav>
  )
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  isHeart,
}: {
  href: string
  label: string
  icon: typeof Home | null
  active: boolean
  isHeart?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        "tap-highlight flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium transition-colors",
        active ? "text-primary" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {isHeart ? (
        <svg
          viewBox="0 0 24 24"
          className={cn("h-6 w-6 transition-all", active ? "fill-primary stroke-primary" : "fill-none stroke-current")}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ) : Icon ? (
        <Icon className={cn("h-6 w-6 transition-all", active && "fill-primary/15")} />
      ) : null}
      {label && <span className={active ? "nav-active-dot" : ""}>{label}</span>}
    </Link>
  )
}
