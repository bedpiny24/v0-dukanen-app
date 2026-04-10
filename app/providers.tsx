"use client"

import type { ReactNode } from "react"
import { LanguageProvider } from "@/lib/i18n"
import { AppProvider } from "@/lib/store"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <AppProvider>{children}</AppProvider>
    </LanguageProvider>
  )
}
