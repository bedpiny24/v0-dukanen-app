"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Heart,
  MessageCircle,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  Edit3,
  Pause,
  CheckCircle2,
  Lightbulb,
  Package,
  Plus,
  ChevronRight,
  ChevronLeft,
  BarChart3,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { BottomNav } from "@/components/bottom-nav"
import { MarkSoldDialog } from "@/components/mark-sold-dialog"
import { useLanguage } from "@/lib/i18n"
import { useApp } from "@/lib/store"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface ListingWithStats {
  id: string
  title: string
  price: number
  image_url: string | null
  category: string
  city: string
  is_active: boolean
  created_at: string
  // Simulated stats (would come from analytics table in production)
  views: number
  saves: number
  messages: number
}

interface DashboardStats {
  totalViews: number
  totalSaves: number
  totalInquiries: number
  conversionRate: number
  viewsTrend: number // percentage change
  savesTrend: number
  inquiriesTrend: number
}

// Simulated stats generator (in production, this would come from the database)
function generateSimulatedStats(listing: { id: string; created_at: string }): {
  views: number
  saves: number
  messages: number
} {
  // Use listing id as seed for consistent random numbers
  const seed = listing.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const daysOld = Math.max(1, Math.floor((Date.now() - new Date(listing.created_at).getTime()) / (1000 * 60 * 60 * 24)))
  
  const views = Math.floor((seed % 50 + 10) * Math.sqrt(daysOld))
  const saves = Math.floor(views * (0.05 + (seed % 10) / 100))
  const messages = Math.floor(views * (0.02 + (seed % 5) / 100))
  
  return { views, saves, messages }
}

export default function SellerDashboardPage() {
  const router = useRouter()
  const { t, dir, language, isHydrated } = useLanguage()
  const { currentUser, profile } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const [listings, setListings] = useState<ListingWithStats[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [soldDialog, setSoldDialog] = useState<{ open: boolean; title?: string }>({
    open: false,
  })

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft
  const ForwardArrow = language === "ar" ? ChevronLeft : ChevronRight

  const fetchListings = useCallback(async () => {
    if (!currentUser) return
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("products")
        .select("id, title, price, image_url, category, city, is_active, created_at")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false })

      if (error) throw error

      // Add simulated stats to each listing
      const listingsWithStats: ListingWithStats[] = (data ?? []).map((listing) => ({
        ...listing,
        ...generateSimulatedStats(listing),
      }))

      setListings(listingsWithStats)
    } catch {
      toast.error(language === "ar" ? "فشل تحميل البيانات" : "Failed to load data")
    } finally {
      setIsLoading(false)
    }
  }, [currentUser, language])

  useEffect(() => {
    if (!currentUser) {
      router.push("/login")
      return
    }
    fetchListings()
  }, [currentUser, fetchListings, router])

  // Calculate dashboard stats
  const stats: DashboardStats = listings.reduce(
    (acc, listing) => {
      if (listing.is_active) {
        acc.totalViews += listing.views
        acc.totalSaves += listing.saves
        acc.totalInquiries += listing.messages
      }
      return acc
    },
    {
      totalViews: 0,
      totalSaves: 0,
      totalInquiries: 0,
      conversionRate: 0,
      viewsTrend: 12, // Simulated positive trend
      savesTrend: 8,
      inquiriesTrend: -3,
    }
  )

  stats.conversionRate =
    stats.totalViews > 0
      ? Math.round((stats.totalInquiries / stats.totalViews) * 100 * 10) / 10
      : 0

  const activeListings = listings.filter((l) => l.is_active)

  const handleMarkSold = async (listing: ListingWithStats) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("products")
        .update({ is_active: false })
        .eq("id", listing.id)
        .eq("user_id", currentUser!.id)

      if (error) throw error

      setListings((prev) =>
        prev.map((l) => (l.id === listing.id ? { ...l, is_active: false } : l))
      )
      setSoldDialog({ open: true, title: listing.title })
    } catch {
      toast.error(language === "ar" ? "فشل الإجراء" : "Action failed")
    }
  }

  const handlePause = async (listing: ListingWithStats) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("products")
        .update({ is_active: !listing.is_active })
        .eq("id", listing.id)
        .eq("user_id", currentUser!.id)

      if (error) throw error

      setListings((prev) =>
        prev.map((l) =>
          l.id === listing.id ? { ...l, is_active: !l.is_active } : l
        )
      )
      toast.success(
        listing.is_active
          ? language === "ar"
            ? "تم إيقاف الإعلان"
            : "Listing paused"
          : language === "ar"
            ? "تم تنشيط الإعلان"
            : "Listing activated"
      )
    } catch {
      toast.error(language === "ar" ? "فشل الإجراء" : "Action failed")
    }
  }

  // Check for listings that might need attention
  const getInsight = (listing: ListingWithStats): string | null => {
    if (listing.views > 50 && listing.messages < 2) {
      return language === "ar"
        ? "فكر في خفض السعر؟"
        : "Consider lowering price?"
    }
    if (listing.views < 10 && listing.saves === 0) {
      return language === "ar"
        ? "أضف صور أفضل"
        : "Add better photos"
    }
    return null
  }

  if (!isHydrated) return null

  return (
    <div
      className="flex min-h-screen flex-col bg-background pb-20"
      dir={safeDir}
    >
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="flex h-14 items-center gap-3 px-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0"
            onClick={() => router.back()}
          >
            <BackArrow className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-foreground">
              {language === "ar" ? "لوحة البائع" : "Seller Dashboard"}
            </h1>
            <p className="text-xs text-muted-foreground">
              {language === "ar" ? "آخر 7 أيام" : "Last 7 days"}
            </p>
          </div>
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/create-listing">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">
                {language === "ar" ? "إعلان جديد" : "New Listing"}
              </span>
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 px-4 py-5">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Stats Cards */}
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-xl border border-border bg-card"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {/* Total Views */}
              <Card className="border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        {language === "ar" ? "المشاهدات" : "Views"}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        {stats.totalViews.toLocaleString()}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium",
                        stats.viewsTrend >= 0
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-red-500/10 text-red-600"
                      )}
                    >
                      {stats.viewsTrend >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {Math.abs(stats.viewsTrend)}%
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {language === "ar" ? "هذا الأسبوع" : "This week"}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Total Saves */}
              <Card className="border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        {language === "ar" ? "المحفوظات" : "Saves"}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        {stats.totalSaves.toLocaleString()}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium",
                        stats.savesTrend >= 0
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-red-500/10 text-red-600"
                      )}
                    >
                      {stats.savesTrend >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {Math.abs(stats.savesTrend)}%
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <Heart className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {language === "ar" ? "هذا الأسبوع" : "This week"}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Total Inquiries */}
              <Card className="border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        {language === "ar" ? "الاستفسارات" : "Inquiries"}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        {stats.totalInquiries.toLocaleString()}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium",
                        stats.inquiriesTrend >= 0
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-red-500/10 text-red-600"
                      )}
                    >
                      {stats.inquiriesTrend >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {Math.abs(stats.inquiriesTrend)}%
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <MessageCircle className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {language === "ar" ? "هذا الأسبوع" : "This week"}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Conversion Rate */}
              <Card className="border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        {language === "ar" ? "معدل التحويل" : "Conversion"}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        {stats.conversionRate}%
                      </p>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                      <BarChart3 className="h-4 w-4 text-primary" />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">
                      {language === "ar"
                        ? "مشاهدة → رسالة"
                        : "View → Message"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Listing Performance Table */}
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold">
                {language === "ar" ? "أداء الإعلانات" : "Listing Performance"}
              </CardTitle>
              <Link
                href="/my-listings"
                className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                {language === "ar" ? "عرض الكل" : "View all"}
                <ForwardArrow className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="space-y-3 p-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex h-16 animate-pulse gap-3 rounded-lg bg-muted"
                    />
                  ))}
                </div>
              ) : activeListings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Package className="mb-3 h-12 w-12 text-muted-foreground/50" />
                  <p className="text-sm font-medium text-foreground">
                    {language === "ar"
                      ? "لا توجد إعلانات نشطة"
                      : "No active listings"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {language === "ar"
                      ? "ابدأ البيع اليوم"
                      : "Start selling today"}
                  </p>
                  <Button asChild size="sm" className="mt-4">
                    <Link href="/create-listing">
                      <Plus className="mr-1.5 h-4 w-4" />
                      {language === "ar" ? "أضف إعلان" : "Add Listing"}
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {activeListings.slice(0, 5).map((listing) => {
                    const insight = getInsight(listing)
                    return (
                      <div
                        key={listing.id}
                        className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50"
                      >
                        {/* Image */}
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {listing.image_url ? (
                            <Image
                              src={listing.image_url}
                              alt={listing.title}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Package className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-sm font-medium text-foreground">
                              {listing.title}
                            </h3>
                            {insight && (
                              <Badge
                                variant="outline"
                                className="shrink-0 gap-1 border-amber-500/30 bg-amber-500/10 px-1.5 py-0 text-[10px] text-amber-600"
                              >
                                <Lightbulb className="h-2.5 w-2.5" />
                                {insight}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {listing.price.toLocaleString()} SSP
                          </p>
                        </div>

                        {/* Stats */}
                        <div className="hidden items-center gap-4 sm:flex">
                          <div className="text-center">
                            <p className="text-sm font-semibold text-foreground">
                              {listing.views}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {language === "ar" ? "مشاهدة" : "Views"}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold text-foreground">
                              {listing.saves}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {language === "ar" ? "حفظ" : "Saves"}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold text-foreground">
                              {listing.messages}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {language === "ar" ? "رسالة" : "Msgs"}
                            </p>
                          </div>
                        </div>

                        {/* Mobile Stats */}
                        <div className="flex items-center gap-3 text-xs text-muted-foreground sm:hidden">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {listing.views}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {listing.saves}
                          </span>
                        </div>

                        {/* Actions */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 shrink-0"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align={language === "ar" ? "start" : "end"}
                          >
                            <DropdownMenuItem asChild>
                              <Link href={`/edit-listing/${listing.id}`}>
                                <Edit3 className="mr-2 h-4 w-4" />
                                {language === "ar" ? "تعديل" : "Edit"}
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handlePause(listing)}
                            >
                              <Pause className="mr-2 h-4 w-4" />
                              {listing.is_active
                                ? language === "ar"
                                  ? "إيقاف"
                                  : "Pause"
                                : language === "ar"
                                  ? "تنشيط"
                                  : "Activate"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleMarkSold(listing)}
                              className="text-primary"
                            >
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              {language === "ar" ? "تم البيع" : "Mark as Sold"}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Tips */}
          {activeListings.length > 0 && (
            <Card className="border-border bg-primary/5">
              <CardContent className="flex items-start gap-3 p-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Lightbulb className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {language === "ar" ? "نصيحة سريعة" : "Quick Tip"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {language === "ar"
                      ? "الإعلانات ذات الصور عالية الجودة تحصل على 3x مشاهدات أكثر. تأكد من إضافة صور واضحة من زوايا متعددة."
                      : "Listings with high-quality photos get 3x more views. Make sure to add clear images from multiple angles."}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Mark Sold Dialog */}
      <MarkSoldDialog
        open={soldDialog.open}
        onOpenChange={(open) => setSoldDialog({ open, title: soldDialog.title })}
        productTitle={soldDialog.title}
      />

      <BottomNav />
    </div>
  )
}
