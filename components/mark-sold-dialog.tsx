"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import confetti from "canvas-confetti"
import { PartyPopper, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { useLanguage } from "@/lib/i18n"

interface MarkSoldDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  productTitle?: string
}

/**
 * Celebration dialog fired when a seller marks an item as sold.
 * Uses canvas-confetti with a two-burst pattern anchored near the top of the
 * dialog, then offers a clear CTA to list another item while the seller is in
 * the mood. No backend changes — the caller is responsible for updating
 * is_active in the database.
 */
export function MarkSoldDialog({
  open,
  onOpenChange,
  productTitle,
}: MarkSoldDialogProps) {
  const { language } = useLanguage()
  const router = useRouter()
  const firedRef = useRef(false)

  useEffect(() => {
    if (!open) {
      firedRef.current = false
      return
    }
    if (firedRef.current) return
    firedRef.current = true

    // Two angled bursts so the confetti feels like it sprays from both sides
    const shoot = (angle: number, originX: number) => {
      confetti({
        particleCount: 70,
        spread: 60,
        angle,
        origin: { x: originX, y: 0.25 },
        scalar: 0.9,
        colors: ["#22A355", "#F5B800", "#FFD93D", "#16803C"],
        disableForReducedMotion: true,
      })
    }

    shoot(60, 0.1)
    shoot(120, 0.9)

    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 50,
        spread: 100,
        startVelocity: 35,
        origin: { y: 0.3 },
        colors: ["#22A355", "#F5B800", "#FFD93D"],
        disableForReducedMotion: true,
      })
    }, 250)

    return () => window.clearTimeout(timer)
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm overflow-hidden">
        <div className="flex flex-col items-center gap-3 pt-2 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <PartyPopper className="h-7 w-7" />
          </div>
          <DialogHeader className="items-center gap-1">
            <DialogTitle className="text-xl">
              {language === "ar" ? "تهانينا على البيع!" : "Congrats on the sale!"}
            </DialogTitle>
            <DialogDescription className="text-center">
              {productTitle
                ? language === "ar"
                  ? `تم وضع علامة "تم البيع" على "${productTitle}". هل تريد إدراج منتج آخر؟`
                  : `"${productTitle}" is marked as sold. Want to list another item?`
                : language === "ar"
                  ? "تم وضع علامة على إعلانك بأنه مُباع. هل تريد إدراج منتج آخر؟"
                  : "Your listing is marked as sold. Want to list another item?"}
            </DialogDescription>
          </DialogHeader>
        </div>

        <DialogFooter className="mt-2 flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="flex-1 gap-2"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-4 w-4" />
            {language === "ar" ? "إغلاق" : "Close"}
          </Button>
          <Button
            type="button"
            className="flex-1 gap-2 bg-primary hover:bg-primary/90"
            onClick={() => {
              onOpenChange(false)
              router.push("/sell")
            }}
          >
            <Plus className="h-4 w-4" />
            {language === "ar" ? "إدراج منتج آخر" : "List another"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
