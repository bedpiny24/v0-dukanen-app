"use client"

import { useState } from "react"
import Image from "next/image"
import { Search, MapPin, ChevronDown } from "lucide-react"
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
  const { t, dir, language } = useLanguage()
  const { selectedCity, setSelectedCity } = useApp()
  const [searchQuery, setSearchQuery] = useState("")

  const handleSearch = (value: string) => {
    setSearchQuery(value)
    onSearch?.(value)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card pt-safe">
      <div className="mx-auto max-w-lg px-4 py-3">
        <div className="flex items-center justify-between gap-3" dir={dir}>
          <div className="flex items-center gap-2">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/copilot_image_1775780486288.jpeg-XsCfaKfJeU0v6lb1985MjJiv0ppKaa.png"
              alt="Dukanen"
              width={40}
              height={40}
              className="rounded-lg"
            />
            <div className="hidden sm:block">
              <span className="text-lg font-bold text-primary">Duka</span>
              <span className="text-lg font-bold text-secondary-foreground">nen</span>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-1 text-muted-foreground"
              >
                <MapPin className="h-4 w-4 text-primary" />
                <span className="max-w-20 truncate text-sm">
                  {t(selectedCity as keyof typeof import("@/lib/i18n").translations.en)}
                </span>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={language === "ar" ? "start" : "end"}>
              {cities.map((city) => (
                <DropdownMenuItem
                  key={city}
                  onClick={() => setSelectedCity(city)}
                  className={selectedCity === city ? "bg-muted" : ""}
                >
                  {t(city as keyof typeof import("@/lib/i18n").translations.en)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {showSearch && (
          <div className="relative mt-3" dir={dir}>
            <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder={t("search")}
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="h-11 rounded-full border-border bg-muted ps-10 text-base"
            />
          </div>
        )}
      </div>
    </header>
  )
}
