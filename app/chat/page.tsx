"use client"

import Image from "next/image"
import Link from "next/link"
import { MessageCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { BottomNav } from "@/components/bottom-nav"
import { useLanguage } from "@/lib/i18n"
import { useApp } from "@/lib/store"

export default function ChatListPage() {
  const { t, dir, isHydrated } = useLanguage()
  const { conversations, currentUser } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date)
  }

  return (
    <div className="min-h-screen bg-background pb-20" dir={safeDir}>
      <header className="sticky top-0 z-40 border-b border-border bg-card px-4 py-3 pt-safe">
        <h1 className="text-lg font-semibold text-foreground">{t("chat")}</h1>
      </header>

      <main className="mx-auto max-w-lg px-4 py-4">
        {!currentUser ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <MessageCircle className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="mt-4 text-lg font-medium text-foreground">
              {t("noMessages")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("loginToContinue")}
            </p>
            <Link
              href="/login"
              className="mt-4 rounded-full bg-primary px-6 py-2 font-medium text-primary-foreground"
            >
              {t("login")}
            </Link>
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <MessageCircle className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="mt-4 text-lg font-medium text-foreground">
              {t("noMessages")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("startConversation")}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {conversations.map((conv) => (
              <Link key={conv.id} href={`/chat/${conv.otherUserId}?product=${conv.productId}`}>
                <Card className="border-border transition-colors hover:bg-muted/50">
                  <CardContent className="flex items-center gap-3 p-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={conv.productImage}
                        alt={conv.productTitle}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-semibold text-foreground">
                          {conv.otherUserName}
                        </p>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {formatTime(conv.lastMessageTime)}
                        </span>
                      </div>
                      <p className="truncate text-sm text-muted-foreground">
                        {conv.productTitle}
                      </p>
                      <p className="mt-1 truncate text-sm text-muted-foreground">
                        {conv.lastMessage}
                      </p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                        {conv.unreadCount}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
