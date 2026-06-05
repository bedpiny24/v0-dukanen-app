"use client"

import { useState } from "react"
import { Star, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/lib/i18n"
import { cn } from "@/lib/utils"

interface ReviewFormProps {
  productId: string
  onSubmit?: (rating: number, comment: string) => Promise<void>
  disabled?: boolean
}

export function ReviewForm({ productId, onSubmit, disabled }: ReviewFormProps) {
  const { language } = useLanguage()
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (rating === 0 || !comment.trim()) {
      return
    }

    try {
      setIsSubmitting(true)
      await onSubmit?.(rating, comment)
      setRating(0)
      setComment("")
    } finally {
      setIsSubmitting(false)
    }
  }

  const isValid = rating > 0 && comment.trim().length > 0

  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-4">
      <h3 className="font-semibold text-foreground">
        {language === "ar" ? "اترك تقييماً" : "Leave a Review"}
      </h3>

      {/* Star Rating */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          {language === "ar" ? "التقييم" : "Rating"}
        </label>
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <button
              key={i}
              onClick={() => setRating(i + 1)}
              onMouseEnter={() => setHoverRating(i + 1)}
              onMouseLeave={() => setHoverRating(0)}
              disabled={disabled}
              className="transition-transform hover:scale-110 disabled:opacity-50"
            >
              <Star
                className={cn(
                  "h-6 w-6 transition-colors",
                  i < (hoverRating || rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground"
                )}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Comment */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          {language === "ar" ? "التعليق" : "Comment"}
        </label>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={language === "ar" ? "شارك رأيك..." : "Share your thoughts..."}
          maxLength={500}
          rows={3}
          disabled={disabled || isSubmitting}
          className="resize-none"
        />
        <p className="text-xs text-muted-foreground">
          {comment.length}/500
        </p>
      </div>

      {/* Submit Button */}
      <Button
        onClick={handleSubmit}
        disabled={!isValid || disabled || isSubmitting}
        className="w-full gap-2"
      >
        <Send className="h-4 w-4" />
        {language === "ar" ? "إرسال التقييم" : "Submit Review"}
      </Button>
    </div>
  )
}
