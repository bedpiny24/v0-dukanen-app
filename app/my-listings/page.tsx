"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  ArrowLeft, ArrowRight, Plus, Trash2, Eye,
  EyeOff, Loader2, PackageOpen, CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { BottomNav } from "@/components/bottom-nav"
import { MarkSoldDialog } from "@/components/mark-sold-dialog"
import { useLanguage } from "@/lib/i18n"
import { useApp } from "@/lib/store"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { useConfirm, ConfirmDialog } from "@/hooks/use-confirm"

interface Listing {
  id: string
  title: string
  price: number
  image_url: string | null
  category: string
  city: string
  is_active: boolean
  created_at: string
}

export default function MyListingsPage() {
  const router = useRouter()
  const { t, dir, language, isHydrated } = useLanguage()
  const { currentUser, profile } = useApp()
  const safeDir = isHydrated ? dir : "ltr"
  const { isOpen, options, showConfirm, handleConfirm, handleCancel } = useConfirm()

  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [markingSoldId, setMarkingSoldId] = useState<string | null>(null)
  const [soldDialog, setSoldDialog] = useState<{ open: boolean; title?: string }>({
    open: false,
  })

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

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
      setListings(data ?? [])
    } catch (error) {
      toast.error(language === "ar" ? "فشل تحميل الإعلانات" : "Failed to load listings")
    } finally {
      setIsLoading(false)
    }
  }, [currentUser, language])

  useEffect(() => {
    if (!currentUser) { router.push("/login"); return }
    fetchListings()
  }, [currentUser, fetchListings, router])

  const handleToggleActive = async (listing: Listing) => {
    setTogglingId(listing.id)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("products")
        .update({ is_active: !listing.is_active })
        .eq("id", listing.id)
        .eq("user_id", currentUser!.id)
      
      if (error) throw error
      
      setListings((prev) =>
        prev.map((l) => l.id === listing.id ? { ...l, is_active: !l.is_active } : l)
      )
      toast.success(
        language === "ar"
          ? listing.is_active
            ? "تم إيقاف الإعلان"
            : "تم تفعيل الإعلان"
          : listing.is_active
          ? "Listing paused"
          : "Listing activated"
      )
    } catch (error) {
      toast.error(language === "ar" ? "فشل الإجراء" : "Action failed")
    } finally {
      setTogglingId(null)
    }
  }

  const handleMarkSold = async (listing: Listing) => {
    if (!listing.is_active) {
      // Already inactive — just open the celebration dialog
      setSoldDialog({ open: true, title: listing.title })
      return
    }
    const confirmed = await showConfirm({
      title: language === "ar" ? "وضع علامة مُباع؟" : "Mark as sold?",
      description: language === "ar"
        ? `سيتم إخفاء "${listing.title}" من المتجر. يمكنك إعادة تنشيطه لاحقاً.`
        : `"${listing.title}" will be hidden from the marketplace. You can reactivate it later.`,
      confirmText: language === "ar" ? "تأكيد البيع" : "Mark as sold",
      cancelText: language === "ar" ? "إلغاء" : "Cancel",
    })
    if (!confirmed) return

    setMarkingSoldId(listing.id)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("products")
        .update({ is_active: false })
        .eq("id", listing.id)
        .eq("user_id", currentUser!.id)

      if (error) throw error

      setListings((prev) =>
        prev.map((l) => (l.id === listing.id ? { ...l, is_active: false } : l)),
      )
      setSoldDialog({ open: true, title: listing.title })
    } catch {
      toast.error(language === "ar" ? "فشل الإجراء" : "Action failed")
    } finally {
      setMarkingSoldId(null)
    }
  }

  const handleDeleteClick = async (listing: Listing) => {
    const confirmed = await showConfirm({
      title: language === "ar" ? "حذف الإعلان؟" : "Delete Listing?",
      description: language === "ar"
        ? `هل أنت متأكد من حذف "${listing.title}"؟`
        : `Are you sure you want to delete "${listing.title}"?`,
      confirmText: language === "ar" ? "حذف" : "Delete",
      cancelText: language === "ar" ? "إلغاء" : "Cancel",
      isDangerous: true,
    })

    if (confirmed) {
      await handleDelete(listing.id)
    }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id)
        .eq("user_id", currentUser!.id)
      
      if (error) throw error
      
      setListings((prev) => prev.filter((l) => l.id !== id))
      toast.success(language === "ar" ? "تم حذف الإعلان" : "Listing deleted")
    } catch (error) {
      toast.error(language === "ar" ? "فشل الحذف" : "Failed to delete")
    } finally {
      setDeletingId(null)
    }
  }

  const formatPrice = (p: number) =>
    new Intl.NumberFormat("en-SS").format(p) + " SSP"

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso))

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-10" dir={safeDir}>
      <header className="sticky top-0 z-40 border-b border-border bg-card pt-safe">
        <div className="mx-auto flex max-w-lg items-center gap-3 px-4 py-3 md:max-w-4xl md:px-6 lg:max-w-6xl xl:max-w-7xl">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
            <BackArrow className="h-5 w-5" />
          </Button>
          <h1 className="flex-1 text-lg font-semibold md:text-xl">{t("myListings")}</h1>
          <Button size="sm" onClick={() => router.push("/sell")} className="gap-1.5">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">{t("addProduct")}</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-4 md:max-w-4xl md:px-6 md:py-6 lg:max-w-5xl">
        {isLoading ? (
          <div
            className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4"
            aria-busy="true"
            aria-live="polite"
          >
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex gap-3 rounded-xl border border-border bg-card p-3"
              >
                <div className="h-24 w-24 shrink-0 animate-pulse rounded-lg bg-muted" />
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                  <div className="flex flex-col gap-1.5">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-muted/60" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-16 animate-pulse rounded bg-muted" />
                    <div className="h-7 w-20 animate-pulse rounded bg-muted" />
                    <div className="ms-auto h-7 w-7 animate-pulse rounded bg-muted" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <div className="rounded-full bg-muted p-6">
              <PackageOpen className="h-10 w-10 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground">No listings yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Start selling by posting your first item
              </p>
            </div>
            <Button onClick={() => router.push("/sell")} className="gap-2">
              <Plus className="h-4 w-4" />
              {t("addProduct")}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className={`flex gap-3 rounded-xl border bg-card p-3 transition-opacity ${
                  listing.is_active ? "border-border opacity-100" : "border-border/50 opacity-60"
                }`}
              >
                {/* Image */}
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={listing.image_url ?? "/placeholder.svg?height=96&width=96"}
                    alt={listing.title}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                  {!listing.is_active && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <span className="rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        Paused
                      </span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <p className="truncate font-semibold text-foreground">{listing.title}</p>
                    <p className="text-sm font-bold text-primary">{formatPrice(listing.price)}</p>
                    <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                      {listing.category} &middot; {listing.city} &middot; {formatDate(listing.created_at)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1 px-2 text-xs"
                      onClick={() => router.push(`/product/${listing.id}`)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1 px-2 text-xs"
                      disabled={togglingId === listing.id}
                      onClick={() => handleToggleActive(listing)}
                    >
                      {togglingId === listing.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : listing.is_active ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {listing.is_active ? "Pause" : "Activate"}
                    </Button>

                    {listing.is_active && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1 border-primary/40 bg-primary/5 px-2 text-xs font-medium text-primary hover:bg-primary/10"
                        disabled={markingSoldId === listing.id}
                        onClick={() => handleMarkSold(listing)}
                        aria-label={language === "ar" ? "وضع علامة مُباع" : "Mark as sold"}
                      >
                        {markingSoldId === listing.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {language === "ar" ? "مُباع" : "Sold"}
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      className="ms-auto h-8 w-8 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      disabled={deletingId === listing.id}
                      onClick={() => handleDeleteClick(listing)}
                      aria-label={language === "ar" ? "حذف الإعلان" : "Delete listing"}
                    >
                      {deletingId === listing.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Confirm delete dialog */}
      <ConfirmDialog
        isOpen={isOpen}
        options={options}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />

      {/* Mark-as-sold celebration */}
      <MarkSoldDialog
        open={soldDialog.open}
        onOpenChange={(open) => setSoldDialog({ open, title: soldDialog.title })}
        productTitle={soldDialog.title}
      />

      <BottomNav />
    </div>
  )
}
