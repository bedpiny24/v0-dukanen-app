"use client"

import { useState } from "react"
import Image from "next/image"
import { Search, MapPin, ChevronDown, Bell } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLanguage } from "@/lib/i18n"
import { useApp, cities } from "@/lib/store"

interface HeaderProps {
  onSearch?: (query: string) => void
  showSearch?: boolean
}

export function Header({ onSearch, showSearch = true }: HeaderProps) {
  const { t, dir, language, isHydrated } = useLanguage()
  const { selectedCity, setSelectedCity } = useApp()
  const [searchQuery, setSearchQuery] = useState("")
  const safeDir = isHydrated ? dir : "ltr"

  const handleSearch = (value: string) => {
    setSearchQuery(value)
    onSearch?.(value)
  }

  return (
    <header className="sticky top-0 z-40 bg-card shadow-sm pt-safe">
      {/* Top brand bar */}
      <div className="bg-primary px-4 py-2.5">
        <div className="mx-auto flex max-w-lg items-center justify-between" dir={safeDir}>
          {/* Logo */}
          <Image
            src="/dukanen-logo.svg"
            alt="Dukanen دكانين"
            width={130}
            height={36}
            className="h-8 w-auto brightness-0 invert"
            priority
          />

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {/* City picker */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex h-8 items-center gap-1 rounded-full px-2 text-primary-foreground/90 hover:bg-white/10 hover:text-primary-foreground"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span className="max-w-[72px] truncate text-xs font-medium">
                    {t(selectedCity as keyof typeof import("@/lib/i18n").translations.en)}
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
                    {t(city as keyof typeof import("@/lib/i18n").translations.en)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-primary-foreground/80 hover:bg-white/10 hover:text-primary-foreground"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Search bar */}
      {showSearch && (
        <div className="border-b border-border bg-card px-4 py-2.5" dir={safeDir}>
          <div className="mx-auto max-w-lg">
            <div className="relative">
              <Search className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder={t("search")}
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="h-10 rounded-full border-border bg-muted ps-10 text-sm placeholder:text-muted-foreground focus-visible:ring-primary/40"
              />
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
