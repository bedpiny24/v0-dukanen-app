"use client"

import type { ReactNode } from "react"
import { LanguageProvider } from "@/lib/i18n"
import { AppProvider } from "@/lib/store"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt"
import { Toaster } from "sonner"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <AppProvider>
        <PWAInstallPrompt />
        <Toaster />
        {children}
      </AppProvider>
    </LanguageProvider>
  )
}
