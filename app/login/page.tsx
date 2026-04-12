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

  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [otp, setOtp] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phoneNumber) return

    setIsLoading(true)
    setError("")
    
    const supabase = createClient()
    const fullPhone = `+211${phoneNumber}`
    
    const { error } = await supabase.auth.signInWithOtp({
      phone: fullPhone,
    })

    setIsLoading(false)
    
    if (error) {
      setError(language === "ar" ? "فشل إرسال الرمز" : "Failed to send code")
      return
    }
    
    setStep("otp")
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otp) return

    setIsLoading(true)
    setError("")
    
    const supabase = createClient()
    const fullPhone = `+211${phoneNumber}`
    
    const { error } = await supabase.auth.verifyOtp({
      phone: fullPhone,
      token: otp,
      type: "sms",
    })

    setIsLoading(false)

    if (error) {
      setError(language === "ar" ? "رمز غير صحيح" : "Invalid code")
      return
    }

    router.push("/")
    router.refresh()
  }

  const handleOTPChange = (value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 6)
    setOtp(cleaned)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background" dir={safeDir}>
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-card px-4 py-3 pt-safe">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => (step === "otp" ? setStep("phone") : router.back())}
          className="shrink-0"
        >
          <BackArrow className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-semibold">{t("login")}</h1>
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
          {t("welcomeBack")}
        </h2>
        <p className="mt-2 text-center text-muted-foreground">
          {t("loginToContinue")}
        </p>

        {error && (
          <div className="mt-4 w-full max-w-sm rounded-lg bg-destructive/10 p-3 text-center text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mt-8 w-full max-w-sm">
          {step === "phone" ? (
            <form onSubmit={handleSendOTP} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">
                  {t("phoneNumber")}
                </label>
                <div className="flex gap-2">
                  <div className="flex h-12 items-center justify-center rounded-lg border border-border bg-muted px-3 text-sm font-medium text-foreground">
                    +211
                  </div>
                  <Input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                    placeholder="9XX XXX XXX"
                    className="h-12 flex-1 border-border bg-card text-base"
                    maxLength={9}
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={phoneNumber.length < 9 || isLoading}
                className="mt-4 h-14 w-full text-base font-semibold"
                size="lg"
              >
                {isLoading ? "..." : t("sendOTP")}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="flex flex-col gap-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  {language === "ar"
                    ? `تم إرسال رمز التحقق إلى +211${phoneNumber}`
                    : `A verification code was sent to +211${phoneNumber}`}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">
                  {t("enterOTP")}
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => handleOTPChange(e.target.value)}
                  placeholder="000000"
                  className="h-14 border-border bg-card text-center text-2xl tracking-[0.5em]"
                  maxLength={6}
                />
              </div>

              <Button
                type="submit"
                disabled={otp.length < 6 || isLoading}
                className="mt-4 h-14 w-full text-base font-semibold"
                size="lg"
              >
                {isLoading ? "..." : t("verifyOTP")}
              </Button>

              <button
                type="button"
                onClick={() => setStep("phone")}
                className="mt-2 text-center text-sm text-primary"
              >
                {language === "ar" ? "تغيير رقم الهاتف" : "Change phone number"}
              </button>
            </form>
          )}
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
