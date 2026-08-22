import { NextRequest, NextResponse } from "next/server"
import { put } from "@vercel/blob"
import { createClient } from "@/lib/supabase/server"

const profileUploadAttempts = new Map<string, { count: number; resetAt: number }>()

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
    const attempt = profileUploadAttempts.get(user.id)
    if (!attempt || attempt.resetAt <= now) {
      profileUploadAttempts.set(user.id, { count: 1, resetAt: now + 300000 })
    } else if (attempt.count >= 5) {
      return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 })
    } else {
      attempt.count += 1
    }

    // Parse form data
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "File must be an image" },
        { status: 400 }
      )
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File must be smaller than 5MB" },
        { status: 400 }
      )
    }

    const buffer = await file.arrayBuffer()
    const filename = `profile-pictures/${user.id}-${Date.now()}-${file.name}`

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error("[v0] Blob storage is not configured")
      return NextResponse.json(
        { error: "Image uploads are temporarily unavailable. Please try again later." },
        { status: 503 }
      )
    }

    const blob = await put(filename, buffer, {
      access: "public",
      contentType: file.type,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    })

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: blob.url })
      .eq("id", user.id)

    if (updateError) {
      console.error("Error updating profile picture URL:", updateError)
      return NextResponse.json({ error: "Unable to save profile picture" }, { status: 500 })
    }

    return NextResponse.json({ url: blob.url }, { status: 200 })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    )
  }
}
