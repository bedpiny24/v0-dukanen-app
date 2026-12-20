"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/i18n"
import { createClient } from "@/lib/supabase/client"

export default function LoginPage() {
  const router = useRouter()
  const { t, dir, language, isHydrated } = useLanguage()
  const safeDir = isHydrated ? dir : "ltr"

  const [mode, setMode] = useState<"login" | "signup">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return

    setIsLoading(true)
    setError("")
    
    const supabase = createClient()
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setIsLoading(false)
    
    if (error) {
      setError(language === "ar" ? "البريد الإلكتروني أو كلمة المرور غير صحيحة" : "Invalid email or password")
      return
    }

    router.push("/")
    router.refresh()
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return

    setIsLoading(true)
    setError("")
    setSuccess("")
    
    try {
      const supabase = createClient()

      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
            `${window.location.origin}/auth/callback`,
          data: {
            name: name.trim() || undefined,
          },
        },
      })

      if (error) {
        // Keep the actual Supabase Auth response visible so configuration,
        // duplicate-account, and validation failures can be diagnosed safely.
        console.error("Dukanen sign-up failed:", {
          code: error.code,
          status: error.status,
          message: error.message,
        })
        setError(language === "ar" ? `فشل إنشاء الحساب: ${error.message}` : `Account creation failed: ${error.message}`)
        return
      }

      setSuccess(language === "ar"
        ? "تم إرسال رابط التأكيد إلى بريدك الإلكتروني"
        : "Check your email for the confirmation link")
    } catch (signupError) {
      console.error("Dukanen sign-up request failed:", signupError)
      setError(language === "ar"
        ? "تعذر الاتصال بخدمة إنشاء الحساب. تحقق من اتصالك وحاول مجدداً."
        : "Could not reach the account service. Check your connection and try again.")
    } finally {
      setIsLoading(false)
    }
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
          {mode === "login" ? t("login") : t("createAccount")}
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

        <h2 className="mt-6 text-2xl font-bold text-foreground">
          {mode === "login" ? t("welcomeBack") : t("createAccount")}
        </h2>
        <p className="mt-2 text-center text-muted-foreground">
          {mode === "login" ? t("loginToContinue") : (language === "ar" ? "أنشئ حسابك للبدء" : "Create your account to get started")}
        </p>

        {error && (
          <div className="mt-4 w-full max-w-sm rounded-lg bg-destructive/10 p-3 text-center text-sm text-destructive">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-4 w-full max-w-sm rounded-lg bg-primary/10 p-3 text-center text-sm text-primary">
            {success}
          </div>
        )}

        <div className="mt-8 w-full max-w-sm">
          <form onSubmit={mode === "login" ? handleLogin : handleSignUp} className="flex flex-col gap-4">
            {mode === "signup" && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">
                  {t("name")}
                </label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={language === "ar" ? "أدخل اسمك" : "Enter your name"}
                  className="h-12 border-border bg-card text-base"
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">
                {language === "ar" ? "البريد الإلكتروني" : "Email"}
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={language === "ar" ? "أدخل بريدك الإلكتروني" : "Enter your email"}
                className="h-12 border-border bg-card text-base"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">
                {language === "ar" ? "كلمة المرور" : "Password"}
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={language === "ar" ? "أدخل كلمة المرور" : "Enter your password"}
                className="h-12 border-border bg-card text-base"
                minLength={6}
              />
            </div>

            <Button
              type="submit"
              disabled={!email || !password || isLoading}
              className="mt-4 h-14 w-full text-base font-semibold"
              size="lg"
            >
              {isLoading ? "..." : (mode === "login" ? t("login") : t("createAccount"))}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login")
                setError("")
                setSuccess("")
              }}
              className="text-sm text-primary"
            >
              {mode === "login" 
                ? (language === "ar" ? "ليس لديك حساب؟ أنشئ حساباً" : "Don't have an account? Sign up")
                : (language === "ar" ? "لديك حساب بالفعل؟ سجل دخول" : "Already have an account? Log in")}
            </button>
          </div>
        </div>

        <div className="mt-auto pt-8">
          <p className="text-center text-xs text-muted-foreground">
            {language === "ar"
              ? "بتسجيل الدخول، أنت توافق على شروط الخدمة وسياسة الخصوصية"
              : "By logging in, you agree to our Terms of Service and Privacy Policy"}
          </p>
        </div>
      </main>
    </div>
  )
}
