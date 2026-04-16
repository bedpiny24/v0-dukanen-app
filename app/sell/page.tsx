"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Camera, X, Loader2 } from "lucide-react"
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
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Preview
    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(file)
    setImageFile(file)
    setUploadError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) { router.push("/login"); return }

    setIsSubmitting(true)
    setIsUploading(false)
    setUploadError(null)

    try {
      let imageUrl = "/placeholder.svg?height=300&width=300"

      if (imageFile) {
        setIsUploading(true)
        try {
          imageUrl = await uploadProductImage(imageFile, currentUser.id)
        } finally {
          setIsUploading(false)
        }
      }

      await addProduct({
        title,
        price: parseInt(price),
        image: imageUrl,
        category,
        condition,
        location: {
          city,
          neighborhood: neighborhood === "custom" ? customNeighborhood : neighborhood,
        },
        description,
      })

      router.push("/")
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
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

          {/* Image Picker */}
          <div>
            <label
              htmlFor="image-upload"
              className="relative flex h-52 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-border bg-muted/40 transition-colors hover:bg-muted/60"
            >
              {imagePreview ? (
                <>
                  <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                      <Loader2 className="h-8 w-8 animate-spin text-white" />
                      <span className="ms-2 text-sm font-medium text-white">Uploading...</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); setImagePreview(null); setImageFile(null) }}
                    className="absolute end-2 top-2 rounded-full bg-black/60 p-1.5 text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <div className="rounded-full bg-primary/10 p-4">
                    <Camera className="h-8 w-8 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{t("uploadImage")}</span>
                  <span className="text-xs text-muted-foreground/70">JPG, PNG, WEBP — max 5 MB</span>
                </div>
              )}
            </label>
            <input
              id="image-upload"
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleImageSelect}
              className="hidden"
            />
            {uploadError && (
              <p className="mt-1 text-sm text-destructive">{uploadError}</p>
            )}
          </div>

          {/* Title */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">{t("productTitle")}</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("productTitle")}
              required
              className="h-12 text-base"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">{t("description")}</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("description")}
              required
              className="min-h-24 text-base"
            />
          </div>

          {/* Price */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">{t("price")} (SSP)</label>
            <Input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
              required
              min={1}
              className="h-12 text-base"
            />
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
