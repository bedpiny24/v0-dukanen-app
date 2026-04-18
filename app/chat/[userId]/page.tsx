"use client"

import { use, useState, useEffect, useRef, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Send, Phone, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/i18n"
import { useApp } from "@/lib/store"
import { createClient } from "@/lib/supabase/client"

interface Message {
  id: string
  content: string
  sender_id: string
  created_at: string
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
  const { getProductById, currentUser } = useApp()
  const safeDir = isHydrated ? dir : "ltr"

  const product = productId ? getProductById(productId) : null
  const [messageText, setMessageText] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const [isLoadingMessages, setIsLoadingMessages] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  const BackArrow = language === "ar" ? ArrowRight : ArrowLeft

  // Scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Get or create conversation, then load messages
  const initConversation = useCallback(async () => {
    if (!currentUser) return
    const supabase = createClient()

    // Try to find existing conversation between currentUser and userId about this product
    const { data: existing } = await supabase
      .from("conversations")
      .select("id")
      .or(`and(buyer_id.eq.${currentUser.id},seller_id.eq.${userId}),and(buyer_id.eq.${userId},seller_id.eq.${currentUser.id})`)
      .eq("product_id", productId ?? "")
      .maybeSingle()

    let convId = existing?.id

    if (!convId) {
      // Create a new conversation
      const { data: newConv } = await supabase
        .from("conversations")
        .insert({
          product_id: productId ?? null,
          buyer_id: currentUser.id,
          seller_id: userId,
        })
        .select("id")
        .single()
      convId = newConv?.id
    }

    if (convId) {
      setConversationId(convId)
      // Load existing messages
      const { data: msgs } = await supabase
        .from("messages")
        .select("id, content, sender_id, created_at")
        .eq("conversation_id", convId)
        .order("created_at", { ascending: true })
      setMessages(msgs ?? [])
    }

    setIsLoadingMessages(false)
  }, [currentUser, userId, productId])

  useEffect(() => {
    initConversation()
  }, [initConversation])

  // Subscribe to new messages via Supabase Realtime
  useEffect(() => {
    if (!conversationId) return
    const supabase = createClient()

    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const msg = payload.new as Message
          // Avoid duplicates from optimistic UI
          setMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
          )
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [conversationId])

  const handleSend = async () => {
    if (!messageText.trim() || !currentUser || !conversationId) return
    const text = messageText
    setMessageText("")
    setIsSending(true)

    const supabase = createClient()

    // Optimistic insert
    const optimisticId = `opt-${Date.now()}`
    const optimistic: Message = {
      id: optimisticId,
      content: text,
      sender_id: currentUser.id,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, optimistic])

    const { data, error } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_id: currentUser.id,
        content: text,
      })
      .select("id, content, sender_id, created_at")
      .single()

    if (!error && data) {
      // Replace optimistic message with real one
      setMessages((prev) =>
        prev.map((m) => (m.id === optimisticId ? data : m))
      )
      // Update last_message on conversation
      await supabase
        .from("conversations")
        .update({ last_message: text, last_message_at: new Date().toISOString() })
        .eq("id", conversationId)
    } else {
      // Remove optimistic on error
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId))
    }

    setIsSending(false)
  }

  const formatTime = (iso: string) =>
    new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(iso))

  const handleCall = () => {
    if (product?.sellerPhone) window.location.href = `tel:${product.sellerPhone}`
  }

  // Fallback seller name when no product context
  const sellerName = product?.sellerName ?? userId.slice(0, 8)

  return (
    <div className="flex min-h-screen flex-col bg-background" dir={safeDir}>
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-card px-4 py-3 pt-safe">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
          <BackArrow className="h-5 w-5" />
        </Button>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          {product && (
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border">
              <Image src={product.image} alt={product.title} fill className="object-cover" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-foreground">{sellerName}</p>
            {product && (
              <p className="truncate text-xs text-muted-foreground">
                {language === "ar" && product.titleAr ? product.titleAr : product.title}
              </p>
            )}
          </div>
        </div>

        {product?.sellerPhone && (
          <Button variant="ghost" size="icon" onClick={handleCall} className="shrink-0 text-primary">
            <Phone className="h-5 w-5" />
          </Button>
        )}
      </header>

      {/* Messages */}
      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4">
          <div className="mx-auto flex max-w-lg flex-col gap-3">
            {isLoadingMessages ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-16 text-center text-muted-foreground">
                <p className="text-sm">No messages yet.</p>
                <p className="text-xs">Say hi to start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => {
                const isMine = message.sender_id === currentUser?.id
                return (
                  <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                        isMine
                          ? "rounded-ee-sm bg-primary text-primary-foreground"
                          : "rounded-es-sm bg-muted text-foreground"
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      <p className={`mt-1 text-xs ${isMine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                        {formatTime(message.created_at)}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input bar */}
        <div className="border-t border-border bg-card p-4 pb-safe">
          {!currentUser ? (
            <div className="mx-auto max-w-lg text-center">
              <p className="mb-2 text-sm text-muted-foreground">Login to send messages</p>
              <Button onClick={() => router.push("/login")} size="sm">{t("login")}</Button>
            </div>
          ) : (
            <div className="mx-auto flex max-w-lg items-center gap-2">
              <Input
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={t("typeMessage")}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                className="h-12 flex-1 rounded-full border-border bg-muted text-base"
              />
              <Button
                onClick={handleSend}
                disabled={!messageText.trim() || isSending}
                size="icon"
                className="h-12 w-12 shrink-0 rounded-full"
              >
                {isSending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
