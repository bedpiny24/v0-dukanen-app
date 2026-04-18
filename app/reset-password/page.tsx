"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/i18n"
import { createClient } from "@/lib/supabase/client"

export default function ResetPasswordPage() {
  const router = useRouter()
  const { language, isHydrated, dir } = useLanguage()
  const safeDir = isHydrated ? dir : "ltr"

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)
  const [sessionReady, setSessionReady] = useState<"checking" | "ready" | "missing">(
    "checking",
  )

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  useEffect(() => {
    const supabase = createClient()

    // Supabase fires PASSWORD_RECOVERY as soon as the recovery session is
    // established from the email link. We also check the current session
    // directly in case the event already fired before we subscribed.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        setSessionReady("ready")
      }
    })

    supabase.auth.getSession().then(({ data }) => {
      setSessionReady((prev) =>
        prev === "ready" ? prev : data.session ? "ready" : "missing",
      )
    })

    return () => {
      sub.subscription.unsubscribe()
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (password.length < 6) {
      setError(
        language === "ar"
          ? "يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل"
          : "Password must be at least 6 characters",
      )
      return
    }

    if (password !== confirmPassword) {
      setError(
        language === "ar"
          ? "كلمتا المرور غير متطابقتين"
          : "Passwords do not match",
      )
      return
    }

    setIsLoading(true)
    setError("")

    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password })

    setIsLoading(false)

    if (updateError) {
      setError(
        language === "ar"
          ? "تعذر تحديث كلمة المرور. قد يكون الرابط منتهي الصلاحية."
          : "Couldn't update your password. The link may have expired.",
      )
      return
    }

    setDone(true)
    setTimeout(() => {
      router.push("/")
      router.refresh()
    }, 1600)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background" dir={safeDir}>
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-card px-4 py-3 pt-safe">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/login")}
          className="shrink-0"
        >
          <BackArrow className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-semibold">
          {language === "ar" ? "كلمة مرور جديدة" : "New password"}
        </h1>
      </header>

      <main className="flex flex-1 flex-col items-center px-4 py-8">
        <Image
          src="/dukanen-logo.svg"
          alt="Dukanen"
          width={160}
          height={60}
          className="h-14 w-auto"
        />

        {sessionReady === "checking" && (
          <div className="mt-10 flex items-center gap-3 text-muted-foreground">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span className="text-sm">
              {language === "ar" ? "جارٍ التحقق من الرابط..." : "Verifying link..."}
            </span>
          </div>
        )}

        {sessionReady === "missing" && (
          <div className="mt-10 flex w-full max-w-sm flex-col items-center text-center">
            <h2 className="text-2xl font-bold text-foreground text-balance">
              {language === "ar" ? "رابط غير صالح" : "Invalid or expired link"}
            </h2>
            <p className="mt-3 text-muted-foreground text-pretty">
              {language === "ar"
                ? "انتهت صلاحية رابط إعادة تعيين كلمة المرور. اطلب واحداً جديداً."
                : "Your password reset link is invalid or has expired. Please request a new one."}
            </p>
            <Link href="/forgot-password" className="mt-6 w-full">
              <Button
                className="h-12 w-full rounded-full text-base font-semibold"
                size="lg"
              >
                {language === "ar" ? "طلب رابط جديد" : "Request a new link"}
              </Button>
            </Link>
          </div>
        )}

        {sessionReady === "ready" && done && (
          <div className="mt-10 flex w-full max-w-sm flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-foreground text-balance">
              {language === "ar" ? "تم تحديث كلمة المرور" : "Password updated"}
            </h2>
            <p className="mt-3 text-muted-foreground text-pretty">
              {language === "ar"
                ? "تم تحديث كلمة المرور بنجاح. جارٍ توجيهك..."
                : "Your password has been updated. Redirecting you..."}
            </p>
          </div>
        )}

        {sessionReady === "ready" && !done && (
          <>
            <h2 className="mt-6 text-2xl font-bold text-foreground text-balance">
              {language === "ar" ? "اختر كلمة مرور جديدة" : "Choose a new password"}
            </h2>
            <p className="mt-2 max-w-sm text-center text-muted-foreground text-pretty">
              {language === "ar"
                ? "اختر كلمة مرور قوية تتذكرها."
                : "Pick a strong password you'll remember."}
            </p>

            {error && (
              <div className="mt-4 w-full max-w-sm rounded-lg bg-destructive/10 p-3 text-center text-sm text-destructive">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 flex w-full max-w-sm flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">
                  {language === "ar" ? "كلمة المرور الجديدة" : "New password"}
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    language === "ar"
                      ? "6 أحرف على الأقل"
                      : "At least 6 characters"
                  }
                  className="h-12 border-border bg-card text-base"
                  minLength={6}
                  required
                  autoComplete="new-password"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">
                  {language === "ar" ? "تأكيد كلمة المرور" : "Confirm password"}
                </label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={
                    language === "ar"
                      ? "أعد إدخال كلمة المرور"
                      : "Re-enter your password"
                  }
                  className="h-12 border-border bg-card text-base"
                  minLength={6}
                  required
                  autoComplete="new-password"
                />
              </div>

              <Button
                type="submit"
                disabled={!password || !confirmPassword || isLoading}
                className="mt-4 h-14 w-full text-base font-semibold"
                size="lg"
              >
                {isLoading
                  ? "..."
                  : language === "ar"
                    ? "تحديث كلمة المرور"
                    : "Update password"}
              </Button>
            </form>
          </>
        )}
      </main>
    </div>
  )
}
