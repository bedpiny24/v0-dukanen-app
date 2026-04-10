"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Camera, X } from "lucide-react"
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

export default function SellPage() {
  const router = useRouter()
  const { t, dir, language, isHydrated } = useLanguage()
  const { addProduct, currentUser } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [category, setCategory] = useState("")
  const [city, setCity] = useState("juba")
  const [neighborhood, setNeighborhood] = useState("")
  const [customNeighborhood, setCustomNeighborhood] = useState("")
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentUser) {
      router.push("/login")
      return
    }

    setIsSubmitting(true)

    const newProduct = {
      title,
      price: parseInt(price),
      image: imagePreview || "/placeholder.svg?height=300&width=300",
      category,
      location: {
        city,
        neighborhood: neighborhood === "custom" ? customNeighborhood : neighborhood,
      },
      description,
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      sellerPhone: currentUser.phone,
      isVerified: currentUser.isVerified,
    }

    addProduct(newProduct)
    setIsSubmitting(false)
    router.push("/")
  }

  const filteredCategories = categories.filter((c) => c !== "all")

  return (
    <div className="min-h-screen bg-background pb-24" dir={safeDir}>
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-card px-4 py-3 pt-safe">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="shrink-0"
        >
          <BackArrow className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-semibold">{t("addProduct")}</h1>
      </header>

      <main className="mx-auto max-w-lg px-4 py-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col items-center">
            <label
              htmlFor="image-upload"
              className="relative flex h-48 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/50 transition-colors hover:bg-muted"
            >
              {imagePreview ? (
                <>
                  <Image
                    src={imagePreview}
                    alt="Preview"
                    fill
                    className="rounded-xl object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      setImagePreview(null)
                    }}
                    className="absolute end-2 top-2 rounded-full bg-destructive p-1 text-destructive-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <>
                  <Camera className="h-10 w-10 text-muted-foreground" />
                  <span className="mt-2 text-sm text-muted-foreground">
                    {t("uploadImage")}
                  </span>
                </>
              )}
            </label>
            <input
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">
              {t("productTitle")}
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("productTitle")}
              required
              className="h-12 border-border bg-card text-base"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">
              {t("description")}
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("description")}
              required
              className="min-h-24 border-border bg-card text-base"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">
              {t("price")} ({t("currency")})
            </label>
            <Input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
              required
              className="h-12 border-border bg-card text-base"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">
              {t("selectCategory")}
            </label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger className="h-12 border-border bg-card text-base">
                <SelectValue placeholder={t("selectCategory")} />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {t(cat as keyof typeof import("@/lib/i18n").translations.en)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">
              {t("selectCity")}
            </label>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger className="h-12 border-border bg-card text-base">
                <SelectValue placeholder={t("selectCity")} />
              </SelectTrigger>
              <SelectContent>
                {cities.map((c) => (
                  <SelectItem key={c} value={c}>
                    {t(c as keyof typeof import("@/lib/i18n").translations.en)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">
              {t("selectNeighborhood")}
            </label>
            <Select value={neighborhood} onValueChange={setNeighborhood}>
              <SelectTrigger className="h-12 border-border bg-card text-base">
                <SelectValue placeholder={t("selectNeighborhood")} />
              </SelectTrigger>
              <SelectContent>
                {neighborhoods.map((n) => (
                  <SelectItem key={n} value={n}>
                    {t(n as keyof typeof import("@/lib/i18n").translations.en)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {neighborhood === "custom" && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">
                {t("customLocation")}
              </label>
              <Input
                value={customNeighborhood}
                onChange={(e) => setCustomNeighborhood(e.target.value)}
                placeholder={t("customLocation")}
                className="h-12 border-border bg-card text-base"
              />
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting || !title || !price || !category}
            className="mt-4 h-14 w-full text-base font-semibold"
            size="lg"
          >
            {isSubmitting ? "..." : t("publishListing")}
          </Button>
        </form>
      </main>

      <BottomNav />
    </div>
  )
}
