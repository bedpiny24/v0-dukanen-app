"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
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

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setIsLoading(false)
      const msg = signInError.message?.toLowerCase() ?? ""
      if (msg.includes("email not confirmed")) {
        setError(
          language === "ar"
            ? "لم يتم تأكيد بريدك الإلكتروني بعد. تحقق من بريدك."
            : "Your email isn't confirmed yet. Check your inbox for the confirmation link.",
        )
      } else {
        setError(
          language === "ar"
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة"
            : "Invalid email or password",
        )
      }
      return
    }

    // Session is now persisted in cookies by @supabase/ssr, so the user stays
    // logged in across reloads and future visits until they sign out.
    router.push("/")
    router.refresh()
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return

    setIsLoading(true)
    setError("")
    setSuccess("")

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

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${window.location.origin}/auth/callback`,
        data: {
          name: name || undefined,
        },
      },
    })

    if (signUpError) {
      setIsLoading(false)
      const msg = signUpError.message?.toLowerCase() ?? ""
      if (msg.includes("registered") || msg.includes("already")) {
        setError(
          language === "ar"
            ? "هذا البريد الإلكتروني مسجل بالفعل. سجل الدخول بدلاً من ذلك."
            : "This email is already registered. Please log in instead.",
        )
        setMode("login")
      } else if (msg.includes("password")) {
        setError(
          language === "ar"
            ? "يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل"
            : "Password must be at least 6 characters",
        )
      } else {
        setError(
          language === "ar" ? "فشل إنشاء الحساب" : "Failed to create account",
        )
      }
      return
    }

    // Supabase returns `identities: []` when the email already exists
    // (obfuscated to prevent user enumeration). Guide the user to log in.
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      setIsLoading(false)
      setError(
        language === "ar"
          ? "هذا البريد الإلكتروني مسجل بالفعل. سجل الدخول بدلاً من ذلك."
          : "This email is already registered. Please log in instead.",
      )
      setMode("login")
      return
    }

    // If email confirmation is disabled, signUp also returns a session and the
    // user is already logged in. Otherwise try to sign in immediately so the
    // account works right away.
    if (data.session) {
      router.push("/")
      router.refresh()
      return
    }

    const { error: autoSignInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setIsLoading(false)

    if (autoSignInError) {
      // Email confirmation is required by the Supabase project.
      setSuccess(
        language === "ar"
          ? "تم إنشاء حسابك. تحقق من بريدك الإلكتروني للتأكيد ثم سجل الدخول."
          : "Account created. Check your email to confirm, then log in.",
      )
      setMode("login")
      return
    }

    router.push("/")
    router.refresh()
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
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">
                  {language === "ar" ? "كلمة المرور" : "Password"}
                </label>
                {mode === "login" && (
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {language === "ar" ? "نسيت كلمة المرور؟" : "Forgot password?"}
                  </Link>
                )}
              </div>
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
