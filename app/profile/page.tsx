"use client"

import Link from "next/link"
import Image from "next/image"
import {
  User,
  Settings,
  Globe,
  ShoppingBag,
  Heart,
  LogOut,
  ChevronRight,
  ChevronLeft,
  BadgeCheck,
  LayoutDashboard,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BottomNav } from "@/components/bottom-nav"
import { useLanguage, type Language } from "@/lib/i18n"
import { useApp } from "@/lib/store"

export default function ProfilePage() {
  const { t, dir, language, setLanguage, isHydrated } = useLanguage()
  const { currentUser, profile, signOut } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const ChevronIcon = language === "ar" ? ChevronLeft : ChevronRight

  const handleLogout = async () => {
    await signOut()
  }

  const menuItems = [
    { icon: ShoppingBag, label: t("myListings"), href: "/my-listings" },
    { icon: Heart, label: t("favorites"), href: "/favorites" },
    ...(profile?.isAdmin
      ? [{ icon: LayoutDashboard, label: "Admin Dashboard", href: "/admin" }]
      : []),
    { icon: Settings, label: t("settings"), href: "/settings/profile" },
  ]

  return (
    <div className="min-h-screen bg-background pb-20" dir={safeDir}>
      <header className="sticky top-0 z-40 border-b border-border bg-card px-4 py-3 pt-safe">
        <h1 className="text-lg font-semibold text-foreground">{t("profile")}</h1>
      </header>

      <main className="mx-auto max-w-lg px-4 py-4">
        {currentUser ? (
          <>
            <Card className="border-border">
              <CardContent className="flex items-center gap-4 p-4">
                {profile?.profilePictureUrl ? (
                  <Image
                    src={profile.profilePictureUrl}
                    alt={profile.name || "Profile"}
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <span className="text-2xl font-bold text-primary">
                      {(profile?.name || currentUser.email || "U").charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-foreground">
                      {profile?.name || currentUser.email || t("profile")}
                    </h2>
                    {profile?.isVerified && (
                      <BadgeCheck className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{currentUser.email}</p>
                  {profile?.phone && (
                    <p className="text-xs text-muted-foreground">{profile.phone}</p>
                  )}
                </div>
                <Link href="/settings/profile">
                  <Button variant="outline" size="sm" className="gap-1">
                    <Settings className="h-4 w-4" />
                    {t("editProfile")}
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {profile?.bio && (
              <Card className="mt-4 border-border">
                <CardContent className="p-4">
                  <p className="text-sm leading-relaxed text-foreground">{profile.bio}</p>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <Card className="border-border">
            <CardContent className="flex flex-col items-center py-8 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <User className="h-10 w-10 text-muted-foreground" />
              </div>
              <p className="mt-4 text-lg font-medium text-foreground">
                {t("welcomeBack")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("loginToContinue")}
              </p>
              <Link href="/login" className="mt-4">
                <Button className="rounded-full px-8">{t("login")}</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        <Card className="mt-4 border-border">
          <CardContent className="p-0">
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium text-foreground">{t("language")}</span>
              </div>
              <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
                <SelectTrigger className="w-32 border-none bg-transparent">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ar">العربية</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {menuItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <div className="flex items-center justify-between border-b border-border px-4 py-4 transition-colors hover:bg-muted/50 last:border-b-0">
                  <div className="flex items-center gap-3">
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium text-foreground">{item.label}</span>
                  </div>
                  <ChevronIcon className="h-5 w-5 text-muted-foreground" />
                </div>
              </Link>
            ))}

            {currentUser && (
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-4 text-destructive transition-colors hover:bg-muted/50"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-medium">{t("logout")}</span>
              </button>
            )}
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-primary">Duka</span>
            <span className="font-semibold text-secondary-foreground">nen</span>
            {" | "}
            <span className="font-semibold text-secondary-foreground">دكانين</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            South Sudan Marketplace
          </p>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
