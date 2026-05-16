"use client"

import { useEffect } from "react"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { useLanguage } from "@/lib/i18n"

/**
 * Chrome/Edge/Android fires `beforeinstallprompt` when the PWA is installable.
 * It is NOT in the standard lib.dom types, so we declare a narrow local type.
 */
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>
}

const VISIT_COUNT_KEY = "dukanen.visitCount"
const INSTALL_DISMISSED_KEY = "dukanen.installDismissed"
const INSTALL_COMPLETED_KEY = "dukanen.installCompleted"
const MIN_VISITS_BEFORE_PROMPT = 3
const TOAST_ID = "dukanen-install-prompt"

/**
 * Invisible component mounted in `<Providers>`.
 *
 * - Increments a localStorage visit counter on every fresh mount.
 * - Captures the browser's `beforeinstallprompt` event so we can trigger it
 *   from our own UI (Chrome requires a user gesture on a button we render).
 * - After the user has opened the app at least 3 times, shows a Sonner toast
 *   inviting them to add Dukanen to their home screen.
 * - Respects dismissal (90 days) and hides itself once installed or if already
 *   running in standalone display mode.
 */
export function PWAInstallPrompt() {
  const { language } = useLanguage()

  useEffect(() => {
    if (typeof window === "undefined") return

    // Already installed or running as a PWA → never prompt
    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      // iOS Safari
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    if (isStandalone) return
    if (window.localStorage.getItem(INSTALL_COMPLETED_KEY)) return

    // Respect "not now" for 90 days
    const dismissedAt = Number(
      window.localStorage.getItem(INSTALL_DISMISSED_KEY) || "0",
    )
    const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000
    if (dismissedAt && Date.now() - dismissedAt < NINETY_DAYS_MS) return

    // Count visits (capped so the number doesn't grow forever)
    const currentCount = Number(
      window.localStorage.getItem(VISIT_COUNT_KEY) || "0",
    )
    const nextCount = Math.min(currentCount + 1, 999)
    window.localStorage.setItem(VISIT_COUNT_KEY, String(nextCount))

    let deferredPrompt: BeforeInstallPromptEvent | null = null

    const onBeforeInstallPrompt = (event: Event) => {
      // Prevent Chrome's automatic mini-infobar so we control the UX
      event.preventDefault()
      deferredPrompt = event as BeforeInstallPromptEvent
      maybeShowToast()
    }

    const onAppInstalled = () => {
      window.localStorage.setItem(INSTALL_COMPLETED_KEY, "1")
      toast.dismiss(TOAST_ID)
    }

    const maybeShowToast = () => {
      if (!deferredPrompt) return
      if (nextCount < MIN_VISITS_BEFORE_PROMPT) return

      toast(
        language === "ar" ? "أضف دكانين للشاشة الرئيسية" : "Add Dukanen to Home Screen",
        {
          id: TOAST_ID,
          description:
            language === "ar"
              ? "وصول أسرع، يعمل بدون إنترنت."
              : "Faster access, works offline.",
          duration: 12000,
          icon: <Download className="h-4 w-4" />,
          action: {
            label: language === "ar" ? "تثبيت" : "Install",
            onClick: async () => {
              if (!deferredPrompt) return
              try {
                await deferredPrompt.prompt()
                const { outcome } = await deferredPrompt.userChoice
                if (outcome === "accepted") {
                  window.localStorage.setItem(INSTALL_COMPLETED_KEY, "1")
                } else {
                  window.localStorage.setItem(
                    INSTALL_DISMISSED_KEY,
                    String(Date.now()),
                  )
                }
              } catch {
                // Some browsers throw if prompt() is already consumed; fail quietly.
              } finally {
                deferredPrompt = null
              }
            },
          },
          cancel: {
            label: language === "ar" ? "ليس الآن" : "Not now",
            onClick: () => {
              window.localStorage.setItem(
                INSTALL_DISMISSED_KEY,
                String(Date.now()),
              )
            },
          },
        },
      )
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt)
    window.addEventListener("appinstalled", onAppInstalled)

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt)
      window.removeEventListener("appinstalled", onAppInstalled)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
