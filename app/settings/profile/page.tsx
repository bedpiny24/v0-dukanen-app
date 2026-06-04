"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ProfilePictureUpload } from "@/components/profile-picture-upload"
import { ThemeToggle } from "@/components/theme-toggle"
import { useApp } from "@/lib/store"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { useLanguage } from "@/lib/i18n"

export default function SettingsProfilePage() {
  const router = useRouter()
  const { currentUser, profile, setSelectedCity } = useApp()
  const { t, language, dir } = useLanguage()
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Form state
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [bio, setBio] = useState("")
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(null)

  // Load profile data
  useEffect(() => {
    if (!currentUser) {
      router.push("/login")
      return
    }

    if (profile) {
      setName(profile.name || "")
      setPhone(profile.phone || "")
      setBio(profile.bio || "")
      setProfilePictureUrl(profile.profilePictureUrl || null)
      setIsLoading(false)
    }
  }, [currentUser, profile, router])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return

    // Validate
    if (!name.trim()) {
      toast.error(language === "ar" ? "الاسم مطلوب" : "Name is required")
      return
    }

    setIsSaving(true)
    try {
      const supabase = createClient()

      const { error } = await supabase
        .from("profiles")
        .update({
          name: name.trim(),
          phone: phone.trim() || null,
          bio: bio.trim() || null,
        })
        .eq("id", currentUser.id)

      if (error) throw error

      toast.success(language === "ar" ? "تم الحفظ بنجاح" : "Changes saved")
      router.push("/profile")
    } catch (error) {
      console.error("Error saving profile:", error)
      toast.error(language === "ar" ? "خطأ في الحفظ" : "Failed to save")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-10" dir={dir}>
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-border bg-card pt-safe">
        <div className="flex items-center gap-3 px-4 py-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="flex-1 text-lg font-semibold">
            {language === "ar" ? "الإعدادات" : "Settings"}
          </h1>
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-lg px-4 py-6 md:max-w-2xl md:px-6">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Profile Picture Section */}
          <div className="rounded-lg border border-border bg-card p-4 md:p-6">
            <h2 className="mb-4 text-base font-semibold text-foreground">
              {language === "ar" ? "صورة الملف الشخصي" : "Profile Picture"}
            </h2>
            <ProfilePictureUpload
              currentImage={profilePictureUrl}
              userName={name}
              onUploadComplete={(url) => {
                setProfilePictureUrl(url)
                toast.success("Picture updated")
              }}
              isLoading={isSaving}
            />
          </div>

          {/* Personal Information */}
          <div className="space-y-4 rounded-lg border border-border bg-card p-4 md:p-6">
            <h2 className="text-base font-semibold text-foreground">
              {language === "ar" ? "المعلومات الشخصية" : "Personal Information"}
            </h2>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                {language === "ar" ? "الاسم" : "Name"} *
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={language === "ar" ? "أدخل اسمك" : "Enter your name"}
                required
                disabled={isSaving}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                {language === "ar" ? "رقم الهاتف" : "Phone"}
              </label>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={language === "ar" ? "مثال: +211912345678" : "e.g. +211912345678"}
                disabled={isSaving}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                {language === "ar" ? "النبذة الشخصية" : "Bio"}
              </label>
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={language === "ar" ? "أخبرنا عن نفسك..." : "Tell us about yourself..."}
                maxLength={500}
                disabled={isSaving}
                className="min-h-20"
              />
              <p className="text-xs text-muted-foreground">
                {bio.length}/500
              </p>
            </div>
          </div>

          {/* Appearance */}
          <div className="space-y-4 rounded-lg border border-border bg-card p-4 md:p-6">
            <h2 className="text-base font-semibold text-foreground">
              {language === "ar" ? "المظهر" : "Appearance"}
            </h2>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                {language === "ar" ? "السمة" : "Theme"}
              </label>
              <ThemeToggle variant="full" />
            </div>
          </div>

          {/* Save Button */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSaving}
              className="flex-1"
            >
              {language === "ar" ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="flex-1 gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {language === "ar" ? "جاري الحفظ..." : "Saving..."}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {language === "ar" ? "حفظ التغييرات" : "Save Changes"}
                </>
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  )
}
