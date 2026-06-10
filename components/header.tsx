"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Search, MapPin, ChevronDown, Bell, Home, MessageCircle, Heart, User, Plus, Settings, BarChart3, Clock, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLanguage, type TranslationKey } from "@/lib/i18n"
import { useApp, cities } from "@/lib/store"
import { cn } from "@/lib/utils"
import { getSearchHistory, addSearchHistory, removeSearchHistoryItem } from "@/lib/search-history"

interface HeaderProps {
  onSearch?: (query: string) => void
  showSearch?: boolean
}

export function Header({ onSearch, showSearch = true }: HeaderProps) {
  const { t, dir, language, isHydrated } = useLanguage()
  const { selectedCity, setSelectedCity, profile } = useApp()
  const pathname = usePathname()
  const [searchQuery, setSearchQuery] = useState("")
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const safeDir = isHydrated ? dir : "ltr"

  // Load search history on mount
  useEffect(() => {
    setSearchHistory(getSearchHistory())
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowHistory(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSearch = (value: string) => {
    setSearchQuery(value)
    onSearch?.(value)
  }

  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
      addSearchHistory(searchQuery.trim())
      setSearchHistory(getSearchHistory())
      setShowHistory(false)
    }
  }

  const handleHistorySelect = (query: string) => {
    setSearchQuery(query)
    onSearch?.(query)
    setShowHistory(false)
  }

  const handleRemoveHistoryItem = (e: React.MouseEvent, query: string) => {
    e.stopPropagation()
    removeSearchHistoryItem(query)
    setSearchHistory(getSearchHistory())
  }

  // Desktop nav links (hidden on mobile/tablet, shown at lg+)
  const desktopNav = [
    { href: "/", icon: Home, label: t("home") },
    { href: "/chat", icon: MessageCircle, label: t("chat") },
    { href: "/favorites", icon: Heart, label: t("favorites") },
    { href: "/profile", icon: User, label: t("profile") },
  ]

  return (
    <header className="sticky top-0 z-40 bg-card shadow-sm pt-safe">
      {/* Top brand bar */}
      <div className="bg-primary px-4 py-2.5">
        <div
          className="mx-auto flex max-w-lg items-center justify-between md:max-w-4xl lg:max-w-6xl xl:max-w-7xl lg:gap-6"
          dir={safeDir}
        >
          {/* Logo — icon on mobile, full wordmark on tablet/desktop */}
          <Link href="/" aria-label="Dukanen home" className="shrink-0">
            {/* Mobile: compact icon mark */}
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-white shadow-sm md:hidden">
              <Image
                src="/dukanen-icon.png"
                alt="Dukanen دكانين"
                width={64}
                height={64}
                className="h-8 w-8 object-contain"
                priority
              />
            </span>
            {/* Tablet & desktop: full typography logo on a clean white pill */}
            <span className="hidden items-center rounded-lg bg-white px-2.5 py-1 shadow-sm md:inline-flex">
              <Image
                src="/dukanen-logo.png"
                alt="Dukanen دكانين"
                width={320}
                height={80}
                className="h-7 w-auto object-contain lg:h-8"
                priority
              />
            </span>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex" aria-label="Primary">
            {desktopNav.map(({ href, icon: Icon, label }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-white/15 text-primary-foreground"
                      : "text-primary-foreground/80 hover:bg-white/10 hover:text-primary-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1 lg:gap-2">
            {/* Sell button (desktop only — mobile has FAB in bottom nav) */}
            <Link href="/sell" className="hidden lg:block">
              <Button
                size="sm"
                className="h-9 gap-1.5 rounded-full bg-secondary px-4 font-semibold text-secondary-foreground shadow hover:bg-secondary/90"
              >
                <Plus className="h-4 w-4" />
                {t("sell")}
              </Button>
            </Link>

            {/* City picker */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex h-8 items-center gap-1 rounded-full px-2 text-primary-foreground/90 hover:bg-white/10 hover:text-primary-foreground lg:h-9"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span className="max-w-[72px] truncate text-xs font-medium lg:max-w-none lg:text-sm">
                    {t(selectedCity as TranslationKey)}
                  </span>
                  <ChevronDown className="h-3 w-3 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={language === "ar" ? "start" : "end"} className="min-w-36">
                {cities.map((city) => (
                  <DropdownMenuItem
                    key={city}
                    onClick={() => setSelectedCity(city)}
                    className={selectedCity === city ? "bg-accent text-accent-foreground font-medium" : ""}
                  >
                    {t(city as TranslationKey)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-primary-foreground/80 hover:bg-white/10 hover:text-primary-foreground lg:h-9 lg:w-9"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
            </Button>

            {/* User profile menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full p-0 hover:bg-white/10 lg:h-9 lg:w-9"
                  aria-label="User menu"
                >
                  {profile?.profilePictureUrl ? (
                    <Image
                      src={profile.profilePictureUrl}
                      alt={profile.name || "User"}
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-full object-cover lg:h-9 lg:w-9"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 lg:h-9 lg:w-9">
                      <User className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={language === "ar" ? "start" : "end"} className="w-56">
                {profile && (
                  <>
                    <div className="px-2 py-1.5 text-sm">
                      <p className="font-semibold text-foreground">{profile.name || "User"}</p>
                      <p className="text-xs text-muted-foreground">{profile.phone}</p>
                    </div>
                    <div className="my-1 border-b border-border" />
                  </>
                )}
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    {language === "ar" ? "الملف الشخصي" : "Profile"}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/seller" className="cursor-pointer">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    {language === "ar" ? "لوحة البائع" : "Seller Dashboard"}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings/profile" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    {language === "ar" ? "الإعدادات" : "Settings"}
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Search bar */}
      {showSearch && (
        <div className="border-b border-border bg-card px-4 py-2.5" dir={safeDir}>
          <div className="mx-auto max-w-lg md:max-w-4xl lg:max-w-6xl xl:max-w-7xl">
            <div className="relative lg:mx-auto lg:max-w-2xl" ref={searchRef}>
              <Search className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder={t("search")}
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => searchHistory.length > 0 && setShowHistory(true)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchSubmit()}
                className="h-10 rounded-full border-border bg-muted ps-10 text-sm placeholder:text-muted-foreground focus-visible:ring-primary/40"
              />

              {/* Search history dropdown */}
              {showHistory && searchHistory.length > 0 && (
                <div className="absolute top-full z-50 mt-1 w-full rounded-lg border border-border bg-card py-1 shadow-lg">
                  <div className="flex items-center justify-between px-3 py-1.5">
                    <span className="text-xs font-medium text-muted-foreground">
                      {language === "ar" ? "عمليات البحث الأخيرة" : "Recent searches"}
                    </span>
                  </div>
                  {searchHistory.map((query) => (
                    <button
                      key={query}
                      onClick={() => handleHistorySelect(query)}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                    >
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="flex-1 truncate text-start">{query}</span>
                      <button
                        onClick={(e) => handleRemoveHistoryItem(e, query)}
                        className="rounded p-0.5 hover:bg-muted-foreground/20"
                        aria-label="Remove"
                      >
                        <X className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
