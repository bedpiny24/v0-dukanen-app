"use client"

import { use, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Send, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/i18n"
import { useApp } from "@/lib/store"

interface Message {
  id: string
  text: string
  isMine: boolean
  timestamp: Date
}

export default function ChatRoomPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = use(params)
  const router = useRouter()
  const searchParams = useSearchParams()
  const productId = searchParams.get("product")

  const { t, dir, language, isHydrated } = useLanguage()
  const { getProductById } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const product = productId ? getProductById(productId) : null
  const [messageText, setMessageText] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hi, is this still available?",
      isMine: true,
      timestamp: new Date("2026-04-10T10:30:00"),
    },
    {
      id: "2",
      text: "Yes, it is! Are you interested?",
      isMine: false,
      timestamp: new Date("2026-04-10T10:32:00"),
    },
    {
      id: "3",
      text: "Can you deliver to Munuki?",
      isMine: true,
      timestamp: new Date("2026-04-10T10:33:00"),
    },
  ])

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  const handleSend = () => {
    if (!messageText.trim()) return

    const newMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      isMine: true,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, newMessage])
    setMessageText("")
  }

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date)
  }

  const handleCall = () => {
    if (product) {
      window.location.href = `tel:${product.sellerPhone}`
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

        {product && (
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={product.image}
                alt={product.title}
                fill
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-foreground">
                {product.sellerName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {language === "ar" && product.titleAr
                  ? product.titleAr
                  : product.title}
              </p>
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={handleCall}
          className="shrink-0 text-primary"
        >
          <Phone className="h-5 w-5" />
        </Button>
      </header>

      <main className="flex flex-1 flex-col">
        <div className="flex-1 overflow-y-auto p-4">
          <div className="mx-auto flex max-w-lg flex-col gap-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                    message.isMine
                      ? "rounded-ee-sm bg-primary text-primary-foreground"
                      : "rounded-es-sm bg-muted text-foreground"
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                  <p
                    className={`mt-1 text-xs ${
                      message.isMine
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border bg-card p-4 pb-safe">
          <div className="mx-auto flex max-w-lg items-center gap-2">
            <Input
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder={t("typeMessage")}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="h-12 flex-1 rounded-full border-border bg-muted text-base"
            />
            <Button
              onClick={handleSend}
              disabled={!messageText.trim()}
              size="icon"
              className="h-12 w-12 shrink-0 rounded-full"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
