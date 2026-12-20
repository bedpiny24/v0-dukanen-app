"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Camera, X, Loader2, AlertCircle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BottomNav } from "@/components/bottom-nav"
import { useLanguage } from "@/lib/i18n"
import { useApp, cities, neighborhoods, categories } from "@/lib/store"
import { uploadProductImage } from "@/lib/upload"
import { validators } from "@/lib/validation"
import { toast } from "sonner"

export default function SellPage() {
  const router = useRouter()
  const { t, dir, language, isHydrated } = useLanguage()
  const { addProduct, currentUser } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [category, setCategory] = useState("")
  const [condition, setCondition] = useState<"new" | "used" | "refurbished">("new")
  const [city, setCity] = useState("juba")
  const [neighborhood, setNeighborhood] = useState("")
  const [customNeighborhood, setCustomNeighborhood] = useState("")
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  
  // Validation states
  const [errors, setErrors] = useState<Record<string, string>>({})
  const titleError = validators.title(title)
  const descError = validators.description(description)
  const priceError = validators.price(price)
  const imageError = imageFiles.length ? { valid: true } : { valid: false, error: "At least one image is required" }

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || [])
    if (!selected.length) return
    const remaining = Math.max(0, 10 - imageFiles.length)
    const accepted: File[] = []
    for (const file of selected.slice(0, remaining)) {
      const validation = validators.imageFile(file)
      if (!validation.valid) {
        setUploadError(validation.error ?? null)
        toast.error(validation.error)
        continue
      }
      accepted.push(file)
    }
    if (selected.length > remaining) toast.error("A listing can have up to 10 photos.")
    if (!accepted.length) return
    setImageFiles((previous) => [...previous, ...accepted])
    setImagePreviews((previous) => [...previous, ...accepted.map((file) => URL.createObjectURL(file))])
    setUploadError(null)
    e.target.value = ""
  }

  const removeImage = (index: number) => {
    setImageFiles((previous) => previous.filter((_, i) => i !== index))
    setImagePreviews((previous) => {
      const removed = previous[index]
      if (removed) URL.revokeObjectURL(removed)
      return previous.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) {
      router.push("/login")
      return
    }

    // Validate all fields
    const newErrors: Record<string, string> = {}
    if (!titleError.valid) newErrors.title = titleError.error || "Invalid title"
    if (!descError.valid) newErrors.description = descError.error || "Invalid description"
    if (!priceError.valid) newErrors.price = priceError.error || "Invalid price"
    if (!imageError.valid) newErrors.image = imageError.error || "Invalid image"
    if (!category) newErrors.category = "Please select a category"
    if (!neighborhood && !customNeighborhood) newErrors.neighborhood = "Please select or enter a neighborhood"

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast.error("Please fix all errors before submitting")
      return
    }

    setIsSubmitting(true)
    setIsUploading(false)
    setUploadError(null)

    try {
      let imageUrl = "/placeholder.svg?height=300&width=300"

      let imageUrls = [imageUrl]
      if (imageFiles.length) {
        setIsUploading(true)
        try {
          imageUrls = await Promise.all(imageFiles.map((file) => uploadProductImage(file, currentUser.id)))
          imageUrl = imageUrls[0]
        } finally {
          setIsUploading(false)
        }
      }

      await addProduct({
        title,
        price: parseInt(price),
        image: imageUrl,
        images: imageUrls,
        category,
        condition,
        location: {
          city,
          neighborhood: neighborhood === "custom" ? customNeighborhood : neighborhood,
        },
        description,
      })

      toast.success("Listing published successfully!")
      router.push("/")
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Something went wrong. Please try again."
      setUploadError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setIsSubmitting(false)
      setIsUploading(false)
    }
  }

  const filteredCategories = categories.filter((c) => c !== "all")
  const isLoading = isSubmitting || isUploading

  return (
    <div className="min-h-screen bg-background pb-24" dir={safeDir}>
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-card px-4 py-3 pt-safe">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
          <BackArrow className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-semibold">{t("addProduct")}</h1>
      </header>

      <main className="mx-auto max-w-lg px-4 py-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          {/* Multi-image picker */}
          <div>
            <label htmlFor="image-upload" className="mb-2 block text-sm font-medium">
              Photos ({imageFiles.length}/10)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {imagePreviews.map((preview, index) => (
                <div key={preview} className="relative aspect-square overflow-hidden rounded-xl border border-border">
                  <Image src={preview} alt={`Listing photo ${index + 1}`} fill className="object-cover" />
                  {index === 0 && <span className="absolute bottom-1 start-1 rounded bg-black/65 px-1.5 py-0.5 text-[10px] text-white">Cover</span>}
                  <button type="button" onClick={() => removeImage(index)} aria-label="Remove photo" className="absolute end-1 top-1 rounded-full bg-black/65 p-1 text-white">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {imageFiles.length < 10 && (
                <label htmlFor="image-upload" className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border bg-muted/40 text-muted-foreground">
                  <Camera className="h-7 w-7 text-primary" />
                  <span className="text-xs font-medium">Add photos</span>
                </label>
              )}
            </div>
            <input id="image-upload" type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/gif" multiple onChange={handleImageSelect} className="hidden" />
            <p className="mt-2 text-xs text-muted-foreground">Add up to 10 photos. JPG, PNG, WEBP or GIF — max 5 MB each. First photo is the cover.</p>
            {uploadError && <p className="mt-1 text-sm text-destructive">{uploadError}</p>}
          </div>

          {/* Title */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor="product-title" className="text-sm font-medium">
                {t("productTitle")}
              </label>
              <span className={`text-xs ${title.length > 90 ? "text-destructive" : "text-muted-foreground"}`}>
                {title.length}/100
              </span>
            </div>
            <Input
              id="product-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("productTitle")}
              required
              maxLength={100}
              aria-label={t("productTitle")}
              aria-describedby={errors.title ? "title-error" : undefined}
              className={`h-12 text-base ${!titleError.valid && title ? "border-destructive" : ""}`}
            />
            {!titleError.valid && title && (
              <p id="title-error" className="flex items-center gap-1 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                {titleError.error}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor="product-description" className="text-sm font-medium">
                {t("description")}
              </label>
              <span className={`text-xs ${description.length > 1800 ? "text-destructive" : "text-muted-foreground"}`}>
                {description.length}/2000
              </span>
            </div>
            <Textarea
              id="product-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("description")}
              required
              maxLength={2000}
              aria-label={t("description")}
              aria-describedby={errors.description ? "desc-error" : undefined}
              className={`min-h-24 text-base ${!descError.valid && description ? "border-destructive" : ""}`}
            />
            {!descError.valid && description && (
              <p id="desc-error" className="flex items-center gap-1 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                {descError.error}
              </p>
            )}
          </div>

          {/* Price */}
          <div className="flex flex-col gap-2">
            <label htmlFor="product-price" className="text-sm font-medium">
              {t("price")} (SSP)
            </label>
            <Input
              id="product-price"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
              required
              min={1}
              max={1000000000}
              aria-label={t("price")}
              aria-describedby={errors.price ? "price-error" : undefined}
              className={`h-12 text-base ${!priceError.valid && price ? "border-destructive" : ""}`}
            />
            {!priceError.valid && price && (
              <p id="price-error" className="flex items-center gap-1 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                {priceError.error}
              </p>
            )}
          </div>

          {/* Category + Condition row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">{t("selectCategory")}</label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger className="h-12 text-base">
                  <SelectValue placeholder={t("selectCategory")} />
                </SelectTrigger>
                <SelectContent>
                  {filteredCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{t(cat as any)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">{t("condition")}</label>
              <Select value={condition} onValueChange={(v) => setCondition(v as any)}>
                <SelectTrigger className="h-12 text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">{t("brandNew")}</SelectItem>
                  <SelectItem value="used">{t("used")}</SelectItem>
                  <SelectItem value="refurbished">{t("refurbished")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* City + Neighborhood row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">{t("selectCity")}</label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger className="h-12 text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cities.map((c) => (
                    <SelectItem key={c} value={c}>{t(c as any)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">{t("selectNeighborhood")}</label>
              <Select value={neighborhood} onValueChange={setNeighborhood}>
                <SelectTrigger className="h-12 text-base">
                  <SelectValue placeholder="Area" />
                </SelectTrigger>
                <SelectContent>
                  {neighborhoods.map((n) => (
                    <SelectItem key={n} value={n}>{t(n as any)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {neighborhood === "custom" && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">{t("customLocation")}</label>
              <Input
                value={customNeighborhood}
                onChange={(e) => setCustomNeighborhood(e.target.value)}
                placeholder={t("customLocation")}
                className="h-12 text-base"
              />
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading || !title || !price || !category}
            className="mt-2 h-14 w-full text-base font-semibold"
            size="lg"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                {isUploading ? "Uploading image..." : "Publishing..."}
              </span>
            ) : (
              t("publishListing")
            )}
          </Button>
        </form>
      </main>

      <BottomNav />
    </div>
  )
}
