"use client"

import { useState } from "react"
import { DollarSign, MessageCircle, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/lib/i18n"
import { cn } from "@/lib/utils"

interface OfferButtonProps {
  productTitle: string
  listingPrice: number
  sellerName: string
  sellerPhone: string
  className?: string
}

/**
 * "Make Offer" shortcut shown on the product page.
 *
 * Because the app contacts sellers via WhatsApp/phone (no in-app chat input yet),
 * this dialog collects an offer amount and a friendly message, then opens the
 * pre-filled WhatsApp conversation — a zero-backend win that cuts typing time
 * for buyers who just want to negotiate a price.
 */
export function OfferButton({
  productTitle,
  listingPrice,
  sellerName,
  sellerPhone,
  className,
}: OfferButtonProps) {
  const { t, language } = useLanguage()
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState<string>(() =>
    // Suggest 90% of the listing price as a polite starting offer
    Math.max(0, Math.round(listingPrice * 0.9)).toString()
  )

  const numericAmount = Number(amount.replace(/[^0-9.]/g, ""))
  const isValid = numericAmount > 0

  const formatPrice = (value: number) =>
    new Intl.NumberFormat(language === "ar" ? "ar-SD" : "en-SS").format(value)

  const messageText = (() => {
    const firstName = sellerName?.split(" ")[0] || sellerName
    const offer = `${formatPrice(numericAmount)} ${t("currency")}`
    if (language === "ar") {
      return `مرحباً ${firstName}، شاهدت إعلانك "${productTitle}". هل تقبل بعرض ${offer}؟`
    }
    return `Hi ${firstName}, I saw your listing "${productTitle}". Would you consider ${offer}?`
  })()

  const openWhatsApp = () => {
    if (!isValid) return
    const phone = sellerPhone.replace(/[^\d+]/g, "").replace(/^\+/, "")
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`
    window.open(url, "_blank", "noopener,noreferrer")
    setOpen(false)
  }

  const callSeller = () => {
    if (!isValid) return
    // Copy the offer line to the clipboard so the user can read it out
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(messageText).catch(() => {})
    }
    window.location.href = `tel:${sellerPhone}`
    setOpen(false)
  }

  const discount = Math.max(0, listingPrice - numericAmount)
  const discountPct =
    listingPrice > 0 ? Math.round((discount / listingPrice) * 100) : 0

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={() => setOpen(true)}
        className={cn(
          "gap-2 border-primary/40 bg-secondary/10 font-semibold text-secondary-foreground hover:bg-secondary/20",
          className,
        )}
      >
        <DollarSign className="h-5 w-5 text-secondary" />
        {language === "ar" ? "تقديم عرض" : "Make Offer"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {language === "ar" ? "قدّم عرضك" : "Make an offer"}
            </DialogTitle>
            <DialogDescription>
              {language === "ar"
                ? `السعر المعلن: ${formatPrice(listingPrice)} ${t("currency")}`
                : `Listed at ${formatPrice(listingPrice)} ${t("currency")}`}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="offer-amount" className="text-sm font-medium">
                {language === "ar" ? "مبلغ العرض" : "Your offer"}
              </Label>
              <div className="relative">
                <Input
                  id="offer-amount"
                  inputMode="numeric"
                  autoFocus
                  value={amount}
                  onChange={(e) =>
                    setAmount(e.target.value.replace(/[^0-9.]/g, ""))
                  }
                  className="h-12 text-base font-semibold"
                  placeholder={formatPrice(listingPrice)}
                />
                <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                  {t("currency")}
                </span>
              </div>
              {isValid && discount > 0 && (
                <p className="text-xs text-muted-foreground">
                  {language === "ar"
                    ? `أقل بنسبة ${discountPct}% من السعر المعلن`
                    : `${discountPct}% below list price`}
                </p>
              )}
            </div>

            {/* Message preview */}
            <div className="rounded-lg border border-border bg-muted/50 p-3">
              <p className="text-xs font-medium uppercase text-muted-foreground">
                {language === "ar" ? "معاينة الرسالة" : "Message preview"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {messageText}
              </p>
            </div>
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="flex-1 gap-2"
              disabled={!isValid}
              onClick={callSeller}
            >
              <Phone className="h-4 w-4" />
              {language === "ar" ? "اتصال" : "Call"}
            </Button>
            <Button
              type="button"
              className="flex-1 gap-2 bg-primary hover:bg-primary/90"
              disabled={!isValid}
              onClick={openWhatsApp}
            >
              <MessageCircle className="h-4 w-4" />
              {language === "ar" ? "إرسال عبر واتساب" : "Send on WhatsApp"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
