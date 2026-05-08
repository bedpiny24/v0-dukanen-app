"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Package,
  Users,
  ShieldCheck,
  TrendingUp,
  CheckCircle,
  Eye,
  Trash2,
  Crown,
  MapPin,
  Calendar,
  ArrowLeft,
  Search,
  Filter,
  BarChart3,
  Lock,
  Shield,
  Activity,
  Flag,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useApp } from "@/lib/store"
import { cn } from "@/lib/utils"
import { ModerationCenter } from "@/components/admin/moderation-center"
import { TrustDashboard } from "@/components/admin/trust-dashboard"
import { AnalyticsDashboard } from "@/components/admin/analytics-dashboard"

type AdminTab = "overview" | "moderation" | "trust" | "listings" | "users" | "analytics"

const premiumColors: Record<string, string> = {
  vip_gold:   "bg-amber-100 text-amber-800 border-amber-200",
  diamond:    "bg-cyan-100 text-cyan-800 border-cyan-200",
  vip:        "bg-purple-100 text-purple-800 border-purple-200",
  enterprise: "bg-emerald-100 text-emerald-800 border-emerald-200",
  premium:    "bg-blue-100 text-blue-800 border-blue-200",
}

export default function AdminPage() {
  const { products, currentUser, profile } = useApp()
  const router = useRouter()
  const [tab, setTab] = useState<AdminTab>("overview")
  const [search, setSearch] = useState("")
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set())
  const [approvedIds, setApprovedIds] = useState<Set<string>>(new Set())

  // Auth is resolved when either there is no logged-in user, or the profile has loaded
  const isAuthResolved = !currentUser || profile !== null
  const isAdmin = !!profile?.isAdmin

  useEffect(() => {
    if (isAuthResolved && !isAdmin) {
      const timer = setTimeout(() => router.replace("/"), 1200)
      return () => clearTimeout(timer)
    }
  }, [isAuthResolved, isAdmin, router])

  if (!isAuthResolved) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm">Loading...</span>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-muted px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-semibold text-foreground">Admins only</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          You don&apos;t have access to the marketplace insights dashboard. Redirecting you back to the marketplace...
        </p>
        <Link href="/">
          <Button size="sm" className="mt-2 rounded-full">Go home</Button>
        </Link>
      </div>
    )
  }

  const visibleProducts = products.filter((p) => !removedIds.has(p.id))
  const filtered = visibleProducts.filter((p) =>
    !search ||
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.sellerName.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  )

  const stats = {
    totalListings: visibleProducts.length,
    premiumListings: visibleProducts.filter((p) => p.premiumTier).length,
    verifiedSellers: new Set(visibleProducts.filter((p) => p.isVerified).map((p) => p.sellerId)).size,
    totalSellers: new Set(visibleProducts.map((p) => p.sellerId)).size,
    categories: new Set(visibleProducts.map((p) => p.category)).size,
    newToday: visibleProducts.filter((p) => {
      const d = new Date(p.createdAt)
      const now = new Date()
      return d.getDate() === now.getDate() && d.getMonth() === now.getMonth()
    }).length,
  }

  const categoryBreakdown = Array.from(
    visibleProducts.reduce((acc, p) => {
      acc.set(p.category, (acc.get(p.category) || 0) + 1)
      return acc
    }, new Map<string, number>())
  ).sort((a, b) => b[1] - a[1])

  const removeProduct = (id: string) => {
    setRemovedIds((prev) => new Set([...prev, id]))
  }

  const approveProduct = (id: string) => {
    setApprovedIds((prev) => new Set([...prev, id]))
  }

  const tabs: { key: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "moderation", label: "Moderation", icon: Flag },
    { key: "trust", label: "Trust", icon: Shield },
    { key: "listings", label: "Listings", icon: Package },
    { key: "users", label: "Sellers", icon: Users },
    { key: "analytics", label: "Analytics", icon: Activity },
  ]

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-sidebar text-sidebar-foreground shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="rounded-lg p-1.5 text-sidebar-foreground/70 transition-colors hover:bg-white/10 hover:text-sidebar-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-base font-bold">Dukanen Admin</h1>
              <p className="text-xs text-sidebar-foreground/60">Marketplace Control Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-white/10 px-3 py-1 text-xs font-medium sm:block">
              {currentUser?.email ?? "admin@dukanen.com"}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground text-xs font-bold">
              A
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* Tab nav */}
        <nav className="mb-6 flex gap-1 overflow-x-auto no-scrollbar rounded-xl border border-border bg-card p-1 shadow-sm">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                "flex flex-1 min-w-fit items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all",
                tab === key
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </nav>

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <StatCard icon={Package} label="Total Listings" value={stats.totalListings} color="text-primary" />
              <StatCard icon={Crown} label="Premium" value={stats.premiumListings} color="text-amber-500" />
              <StatCard icon={Users} label="Total Sellers" value={stats.totalSellers} color="text-blue-600" />
              <StatCard icon={ShieldCheck} label="Verified" value={stats.verifiedSellers} color="text-emerald-600" />
              <StatCard icon={LayoutDashboard} label="Categories" value={stats.categories} color="text-purple-600" />
              <StatCard icon={TrendingUp} label="New Today" value={stats.newToday} color="text-orange-500" />
            </div>

            {/* Category breakdown */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h2 className="mb-4 font-semibold text-foreground">Listings by Category</h2>
              <div className="space-y-3">
                {categoryBreakdown.map(([cat, count]) => {
                  const pct = Math.round((count / stats.totalListings) * 100)
                  return (
                    <div key={cat} className="flex items-center gap-3">
                      <span className="w-28 shrink-0 text-sm capitalize text-muted-foreground">{cat}</span>
                      <div className="flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-2.5 rounded-full bg-primary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-12 shrink-0 text-end text-sm font-semibold text-foreground">
                        {count}
                        <span className="ms-1 text-xs font-normal text-muted-foreground">({pct}%)</span>
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Recent listings preview */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Recent Listings</h2>
                <Button variant="ghost" size="sm" onClick={() => setTab("listings")} className="text-primary text-xs">
                  View all
                </Button>
              </div>
              <div className="space-y-2">
                {visibleProducts.slice(0, 5).map((p) => (
                  <ListingRow
                    key={p.id}
                    product={p}
                    isApproved={approvedIds.has(p.id)}
                    onApprove={() => approveProduct(p.id)}
                    onRemove={() => removeProduct(p.id)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MODERATION TAB */}
        {tab === "moderation" && (
          <ModerationCenter />
        )}

        {/* TRUST TAB */}
        {tab === "trust" && (
          <TrustDashboard />
        )}

        {/* LISTINGS TAB */}
        {tab === "listings" && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search listings, sellers, categories..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-10 bg-card ps-9"
                />
              </div>
              <Button variant="outline" size="icon" className="h-10 w-10 shrink-0">
                <Filter className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filtered.length}</span> listings
            </p>

            <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
              <div className="divide-y divide-border">
                {filtered.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">No listings found</div>
                ) : (
                  filtered.map((p) => (
                    <ListingRow
                      key={p.id}
                      product={p}
                      isApproved={approvedIds.has(p.id)}
                      onApprove={() => approveProduct(p.id)}
                      onRemove={() => removeProduct(p.id)}
                      detailed
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* SELLERS TAB */}
        {tab === "users" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
              <div className="divide-y divide-border">
                {Array.from(
                  visibleProducts.reduce((acc, p) => {
                    if (!acc.has(p.sellerId)) {
                      acc.set(p.sellerId, {
                        id: p.sellerId,
                        name: p.sellerName,
                        phone: p.sellerPhone,
                        verified: p.isVerified || false,
                        listings: 0,
                        hasPremium: false,
                      })
                    }
                    const seller = acc.get(p.sellerId)!
                    seller.listings++
                    if (p.premiumTier) seller.hasPremium = true
                    return acc
                  }, new Map<string, { id: string; name: string; phone: string; verified: boolean; listings: number; hasPremium: boolean }>())
                ).map(([, seller]) => (
                  <div key={seller.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                        {seller.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">{seller.name}</p>
                          {seller.verified && (
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                          )}
                          {seller.hasPremium && (
                            <Crown className="h-3.5 w-3.5 text-amber-500" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{seller.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {seller.listings} {seller.listings === 1 ? "listing" : "listings"}
                      </Badge>
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-primary">
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {tab === "analytics" && (
          <AnalyticsDashboard />
        )}

        {/* LEGACY REPORTS TAB (kept for reference) */}
        {tab === "legacy_reports" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Premium breakdown */}
              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <h2 className="mb-4 font-semibold text-foreground">Premium Tier Breakdown</h2>
                <div className="space-y-2">
                  {Object.entries(
                    visibleProducts.reduce((acc, p) => {
                      const key = p.premiumTier || "standard"
                      acc[key] = (acc[key] || 0) + 1
                      return acc
                    }, {} as Record<string, number>)
                  ).sort((a, b) => b[1] - a[1]).map(([tier, count]) => (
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
                  {Object.entries(
                    visibleProducts.reduce((acc, p) => {
                      const key = p.condition || "unspecified"
                      acc[key] = (acc[key] || 0) + 1
                      return acc
                    }, {} as Record<string, number>)
                  ).sort((a, b) => b[1] - a[1]).map(([cond, count]) => (
                    <div key={cond} className="flex items-center justify-between">
                      <span className="text-sm capitalize text-muted-foreground">{cond}</span>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${Math.round((count / stats.totalListings) * 100)}%` }}
                          />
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
                  {Array.from(
                    visibleProducts.reduce((acc, p) => {
                      acc.set(p.location.city, (acc.get(p.location.city) || 0) + 1)
                      return acc
                    }, new Map<string, number>())
                  ).map(([city, count]) => (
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
        )}
      </div>
    </div>
  )
}

/* Stat card */
function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof LayoutDashboard
  label: string
  value: number
  color: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <Icon className={cn("mb-2 h-5 w-5", color)} />
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

/* Listing row */
function ListingRow({
  product: p,
  isApproved,
  onApprove,
  onRemove,
  detailed = false,
}: {
  product: ReturnType<typeof useApp>["products"][0]
  isApproved: boolean
  onApprove: () => void
  onRemove: () => void
  detailed?: boolean
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-muted">
        <Image src={p.image} alt={p.title} fill className="object-cover" sizes="48px" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="truncate text-sm font-semibold text-foreground">{p.title}</p>
          {p.premiumTier && (
            <Badge
              variant="outline"
              className={cn("text-[10px] capitalize", premiumColors[p.premiumTier])}
            >
              {p.premiumTier.replace("_", " ")}
            </Badge>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
          <span className="capitalize">{p.category}</span>
          {detailed && (
            <>
              <span className="flex items-center gap-0.5">
                <Users className="h-3 w-3" />{p.sellerName}
              </span>
              <span className="flex items-center gap-0.5">
                <MapPin className="h-3 w-3" />{p.location.city}
              </span>
              <span className="flex items-center gap-0.5">
                <Calendar className="h-3 w-3" />
                {new Date(p.createdAt).toLocaleDateString()}
              </span>
            </>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <p className="hidden text-sm font-bold text-primary sm:block">
          {new Intl.NumberFormat().format(p.price)}
        </p>
        {isApproved ? (
          <Badge className="hidden bg-emerald-100 text-emerald-800 sm:flex">
            <CheckCircle className="me-1 h-3 w-3" /> Approved
          </Badge>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={onApprove}
            className="hidden h-7 px-2 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50 sm:flex"
          >
            <CheckCircle className="me-1 h-3.5 w-3.5" />
            Approve
          </Button>
        )}
        <Link href={`/product/${p.id}`}>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
            <Eye className="h-3.5 w-3.5" />
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          className="h-7 w-7 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
}
