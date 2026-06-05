"use client"

import { useState, useEffect } from "react"
import { MapPin, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n"
import { useApp, cities } from "@/lib/store"
import { cn } from "@/lib/utils"

interface LocationFilterProps {
  onFilterChange?: (filterType: "all" | "nearby") => void
  disabled?: boolean
}

export function LocationFilter({ onFilterChange, disabled }: LocationFilterProps) {
  const { t, language } = useLanguage()
  const { getNearbyProducts, selectedCity } = useApp()
  const [filterMode, setFilterMode] = useState<"all" | "nearby">("all")
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [nearbyCount, setNearbyCount] = useState(0)

  // Request geolocation on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        },
        () => {
          // Silently fail if user denies location access
        }
      )
    }
  }, [])

  // Count nearby products
  useEffect(() => {
    if (filterMode === "nearby") {
      const nearby = getNearbyProducts()
      setNearbyCount(nearby.length)
    }
  }, [filterMode, getNearbyProducts])

  const handleFilterChange = (mode: "all" | "nearby") => {
    setFilterMode(mode)
    onFilterChange?.(mode)
  }

  const isNearbyAvailable = userLocation !== null

  return (
    <div className="flex items-center gap-2 rounded-full bg-muted p-1">
      <button
        onClick={() => handleFilterChange("all")}
        disabled={disabled}
        className={cn(
          "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all",
          filterMode === "all"
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        {language === "ar" ? "كل المنتجات" : "All"}
      </button>

      <button
        onClick={() => handleFilterChange("nearby")}
        disabled={disabled || !isNearbyAvailable}
        className={cn(
          "flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all",
          filterMode === "nearby" && isNearbyAvailable
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
        )}
        title={!isNearbyAvailable ? "Enable location access to use this filter" : ""}
      >
        <MapPin className="h-4 w-4" />
        <span>{language === "ar" ? "قريب" : "Nearby"}</span>
        {isNearbyAvailable && nearbyCount > 0 && (
          <span className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-foreground/20 text-xs">
            {nearbyCount}
          </span>
        )}
      </button>
    </div>
  )
}
