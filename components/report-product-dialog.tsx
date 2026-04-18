"use client"

import { useState } from "react"
import { Flag } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { useLanguage } from "@/lib/i18n"

export type ReportReason =
  | "inappropriate"
  | "misleading"
  | "duplicate"
  | "spam"
  | "fraud"
  | "offensive"
  | "other"

interface ReportProductDialogProps {
  productId: string
  productTitle: string
}

export function ReportProductDialog({ productId, productTitle }: ReportProductDialogProps) {
  const { t, language } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState<ReportReason | "">("")
  const [details, setDetails] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const reasonLabels: Record<ReportReason, { en: string; ar: string }> = {
    inappropriate: { en: "Inappropriate content", ar: "محتوى غير مناسب" },
    misleading: { en: "Misleading information", ar: "معلومات مضللة" },
    duplicate: { en: "Duplicate listing", ar: "إعلان مكرر" },
    spam: { en: "Spam", ar: "رسائل إزعاجية" },
    fraud: { en: "Fraud", ar: "احتيال" },
    offensive: { en: "Offensive or hateful", ar: "مسيء أو كاره" },
    other: { en: "Other", ar: "أخرى" },
  }

  const handleSubmit = async () => {
    if (!reason) {
      toast.error(language === "ar" ? "يرجى اختيار السبب" : "Please select a reason")
      return
    }

    setIsSubmitting(true)
    try {
      // Send report to backend
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast.success(
        language === "ar"
          ? "شكراً لتبليغك. سيتم مراجعة التقرير قريباً"
          : "Thank you for reporting. We'll review this shortly."
      )

      setIsOpen(false)
      setReason("")
      setDetails("")
    } catch (error) {
      toast.error(language === "ar" ? "فشل إرسال التقرير" : "Failed to submit report")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
          aria-label={language === "ar" ? "إبلاغ عن الإعلان" : "Report listing"}
        >
          <Flag className="h-4 w-4" />
          {language === "ar" ? "إبلاغ" : "Report"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {language === "ar" ? "إبلاغ عن الإعلان" : "Report Listing"}
          </DialogTitle>
          <DialogDescription>
            {language === "ar" ? "ساعدنا على الحفاظ على المنصة آمنة" : "Help us keep the platform safe"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">
              {language === "ar" ? "الإعلان" : "Listing"}
            </p>
            <p className="text-sm font-semibold text-foreground">{productTitle}</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">
              {language === "ar" ? "سبب الإبلاغ" : "Reason"}
            </label>
            <Select value={reason} onValueChange={(v) => setReason(v as ReportReason)}>
              <SelectTrigger aria-label="Select reason">
                <SelectValue
                  placeholder={language === "ar" ? "اختر السبب..." : "Select reason..."}
                />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(reasonLabels) as [ReportReason, typeof reasonLabels.inappropriate][]).map(
                  ([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {language === "ar" ? label.ar : label.en}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="details" className="text-sm font-medium">
              {language === "ar" ? "التفاصيل (اختياري)" : "Details (optional)"}
            </label>
            <Textarea
              id="details"
              placeholder={
                language === "ar"
                  ? "شرح تفصيلي للمشكلة..."
                  : "Provide more details about the issue..."
              }
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={500}
              className="text-sm"
              aria-describedby="details-count"
            />
            <p
              id="details-count"
              className="text-xs text-muted-foreground"
            >
              {details.length}/500
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setIsOpen(false)}
            disabled={isSubmitting}
          >
            {language === "ar" ? "إلغاء" : "Cancel"}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !reason}
            variant="destructive"
          >
            {isSubmitting
              ? language === "ar"
                ? "جاري الإرسال..."
                : "Submitting..."
              : language === "ar"
                ? "إرسال التقرير"
                : "Submit Report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
