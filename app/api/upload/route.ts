import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const uploadAttempts = new Map<string, { count: number; resetAt: number }>()

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const now = Date.now()
    const attempt = uploadAttempts.get(user.id)
    if (!attempt || attempt.resetAt <= now) {
      uploadAttempts.set(user.id, { count: 1, resetAt: now + 300000 })
    } else if (attempt.count >= 5) {
      return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 })
    } else {
      attempt.count += 1
    }

    // Parse form data
    const formData = await request.formData()
    const file = formData.get("file") as File
    const folder = (formData.get("folder") as string) || "uploads"

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file is an image
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "File must be an image" },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File must be smaller than 5MB" },
        { status: 400 }
      )
    }

    // Generate unique filename
    const ext = file.name.split(".").pop() ?? "jpg"
    const filename = `${folder}/${user.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error("[v0] Blob storage is not configured")
      return NextResponse.json(
        { error: "Image uploads are temporarily unavailable. Please try again later." },
        { status: 503 }
      )
    }

    const blob = await put(filename, file, {
      access: "public",
      contentType: file.type,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    })

    return NextResponse.json({ url: blob.url }, { status: 200 })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    )
  }
}
