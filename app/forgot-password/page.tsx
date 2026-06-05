"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/i18n"
import { createClient } from "@/lib/supabase/client"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const { language, isHydrated, dir } = useLanguage()
  const safeDir = isHydrated ? dir : "ltr"

  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    setIsLoading(true)
    setError("")

    // Check if Supabase is configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      setError(
        language === "ar"
          ? "خدمة المصادقة غير متوفرة حالياً. يرجى المحاولة لاحقاً."
          : "Authentication service is not available right now. Please try again later.",
      )
      setIsLoading(false)
      return
    }

    const supabase = createClient()
    const redirectTo =
      process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
      `${window.location.origin}/auth/callback?type=recovery`

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      { redirectTo },
    )

    setIsLoading(false)

    if (resetError) {
      setError(
        language === "ar"
          ? "تعذر إرسال رابط إعادة التعيين. حاول مرة أخرى."
          : "Couldn't send the reset link. Please try again.",
      )
      return
    }

    // Supabase doesn't reveal whether the email is registered to prevent
    // enumeration, so we always show the same confirmation.
    setSent(true)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background" dir={safeDir}>
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-card px-4 py-3 pt-safe">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="shrink-0"
        >
          <BackArrow className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-semibold">
          {language === "ar" ? "نسيت كلمة المرور" : "Forgot password"}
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

        {sent ? (
          <div className="mt-10 flex w-full max-w-sm flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Mail className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-foreground text-balance">
              {language === "ar" ? "تحقق من بريدك الإلكتروني" : "Check your email"}
            </h2>
            <p className="mt-3 text-muted-foreground text-pretty">
              {language === "ar"
                ? `إذا كان ${email} يطابق حساباً، فقد أرسلنا رابطاً لإعادة تعيين كلمة المرور.`
                : `If ${email} matches an account, we sent a password reset link to it.`}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {language === "ar"
                ? "قد يستغرق وصول البريد بضع دقائق. لا تنس التحقق من مجلد الرسائل غير المرغوب فيها."
                : "It may take a few minutes. Don't forget to check your spam folder."}
            </p>
            <Button
              onClick={() => router.push("/login")}
              className="mt-8 h-12 w-full rounded-full text-base font-semibold"
              size="lg"
            >
              {language === "ar" ? "العودة لتسجيل الدخول" : "Back to login"}
            </Button>
            <button
              type="button"
              onClick={() => {
                setSent(false)
                setEmail("")
              }}
              className="mt-4 text-sm text-primary"
            >
              {language === "ar" ? "إرسال إلى بريد آخر" : "Use a different email"}
            </button>
          </div>
        ) : (
          <>
            <h2 className="mt-6 text-2xl font-bold text-foreground text-balance">
              {language === "ar" ? "إعادة تعيين كلمة المرور" : "Reset your password"}
            </h2>
            <p className="mt-2 max-w-sm text-center text-muted-foreground text-pretty">
              {language === "ar"
                ? "أدخل عنوان بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور."
                : "Enter your email address and we'll send you a link to reset your password."}
            </p>

            {error && (
              <div className="mt-4 w-full max-w-sm rounded-lg bg-destructive/10 p-3 text-center text-sm text-destructive">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 flex w-full max-w-sm flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">
                  {language === "ar" ? "البريد الإلكتروني" : "Email"}
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    language === "ar" ? "أدخل بريدك الإلكتروني" : "Enter your email"
                  }
                  className="h-12 border-border bg-card text-base"
                  required
                  autoComplete="email"
                />
              </div>

              <Button
                type="submit"
                disabled={!email || isLoading}
                className="mt-4 h-14 w-full text-base font-semibold"
                size="lg"
              >
                {isLoading
                  ? "..."
                  : language === "ar"
                    ? "إرسال رابط إعادة التعيين"
                    : "Send reset link"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link href="/login" className="text-sm text-primary">
                {language === "ar"
                  ? "تذكرت كلمة المرور؟ سجل دخول"
                  : "Remembered your password? Log in"}
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
