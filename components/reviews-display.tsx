"use client"

import { useState } from "react"
import { Star, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export interface Review {
  id: string
  rating: number
  comment: string
  reviewer: {
    name: string
    image?: string
  }
  createdAt: Date
}

interface ReviewsDisplayProps {
  reviews: Review[]
  averageRating: number
  totalReviews: number
}

export function ReviewsDisplay({ reviews, averageRating, totalReviews }: ReviewsDisplayProps) {
  const { language } = useLanguage()

  return (
    <div className="space-y-4">
      {/* Rating Summary */}
      <div className="flex items-center gap-4">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-foreground">{averageRating.toFixed(1)}</span>
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-4 w-4",
                  i < Math.round(averageRating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground"
                )}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            {totalReviews} {language === "ar" ? "تقييم" : "review"}
            {totalReviews !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Reviews List */}
      {reviews.length > 0 ? (
        <div className="space-y-3 divide-y divide-border">
          {reviews.map((review) => (
            <div key={review.id} className="pt-3 first:pt-0">
              <div className="mb-2 flex items-center justify-between">
                <p className="font-medium text-foreground">{review.reviewer.name}</p>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-3.5 w-3.5",
                        i < review.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                      )}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{review.comment}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(review.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-sm text-muted-foreground">
          {language === "ar" ? "لا توجد تقييمات بعد" : "No reviews yet"}
        </p>
      )}
    </div>
  )
}
