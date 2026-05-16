"use client"

import { useMemo } from "react"
import { MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface Product {
  category: string
  condition?: string
  premiumTier?: string
  location: { city: string }
}

interface AnalyticsTabProps {
  products: Product[]
}

const premiumColors: Record<string, string> = {
  vip_gold: "bg-amber-100 text-amber-800 border-amber-200",
  diamond: "bg-cyan-100 text-cyan-800 border-cyan-200",
  vip: "bg-purple-100 text-purple-800 border-purple-200",
  enterprise: "bg-emerald-100 text-emerald-800 border-emerald-200",
  premium: "bg-blue-100 text-blue-800 border-blue-200",
}

export default function AnalyticsTab({ products }: AnalyticsTabProps) {
  const totalListings = products.length

  const premiumBreakdown = useMemo(() => {
    const breakdown = products.reduce(
      (acc, p) => {
        const key = p.premiumTier || "standard"
        acc[key] = (acc[key] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return Object.entries(breakdown)
      .sort((a, b) => b[1] - a[1])
      .map(([tier, count]) => ({
        tier,
        count,
      }))
  }, [products])

  const conditionBreakdown = useMemo(() => {
    const breakdown = products.reduce(
      (acc, p) => {
        const key = p.condition || "unspecified"
        acc[key] = (acc[key] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return Object.entries(breakdown)
      .sort((a, b) => b[1] - a[1])
      .map(([condition, count]) => ({
        condition,
        count,
        percentage: Math.round((count / totalListings) * 100),
      }))
  }, [products, totalListings])

  const cityBreakdown = useMemo(() => {
    const breakdown = products.reduce(
      (acc, p) => {
        acc.set(p.location.city, (acc.get(p.location.city) || 0) + 1)
        return acc
      },
      new Map<string, number>()
    )

    return Array.from(breakdown).sort((a, b) => b[1] - a[1])
  }, [products])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Premium breakdown */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-foreground">Premium Tier Breakdown</h2>
          <div className="space-y-2">
            {premiumBreakdown.map(({ tier, count }) => (
              <div key={tier} className="flex items-center justify-between">
                <Badge
                  variant="outline"
                  className={cn(
                    "capitalize text-xs",
                    tier !== "standard" ? premiumColors[tier] : "bg-muted text-muted-foreground"
                  )}
                >
                  {tier.replace("_", " ")}
                </Badge>
                <span className="text-sm font-semibold text-foreground">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Condition breakdown */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-foreground">Product Conditions</h2>
          <div className="space-y-2">
            {conditionBreakdown.map(({ condition, count, percentage }) => (
              <div key={condition} className="flex items-center justify-between">
                <span className="text-sm capitalize text-muted-foreground">{condition}</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-primary transition-all" style={{ width: `${percentage}%` }} />
                  </div>
                  <span className="w-6 text-end text-sm font-semibold text-foreground">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* City breakdown */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:col-span-2">
          <h2 className="mb-4 font-semibold text-foreground">Listings by City</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {cityBreakdown.map(([city, count]) => (
              <div key={city} className="rounded-xl border border-border bg-muted p-3 text-center">
                <MapPin className="mx-auto mb-1 h-4 w-4 text-primary" />
                <p className="text-sm font-bold text-foreground">{count}</p>
                <p className="text-xs capitalize text-muted-foreground">{city}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
