"use client"

import type { ReactNode } from "react"
import { LanguageProvider } from "@/lib/i18n"
import { AppProvider } from "@/lib/store"
import { ThemeProvider } from "@/components/theme-provider"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt"
import { Toaster } from "sonner"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <LanguageProvider>
        <AppProvider>
          <PWAInstallPrompt />
          <Toaster />
          {children}
        </AppProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
