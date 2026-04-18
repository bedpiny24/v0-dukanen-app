/**
 * Report API Endpoint
 * POST /api/reports - Submit a product report
 * GET /api/reports - Get reports (admin only)
 */

import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { logger } from "@/lib/logger"
import { submitReport as serviceSubmitReport, getReports as serviceGetReports } from "@/lib/report-service"

// Rate limiter for reports
const reportLimiter = new Map<string, { count: number; resetTime: number }>()

function checkReportRateLimit(userId: string): boolean {
  const now = Date.now()
  const userLimit = reportLimiter.get(userId)

  if (!userLimit || userLimit.resetTime < now) {
    reportLimiter.set(userId, { count: 1, resetTime: now + 3600000 }) // 1 hour
    return true
  }

  if (userLimit.count < 10) {
    // Max 10 reports per hour
    userLimit.count++
    return true
  }

  return false
}

/**
 * POST /api/reports - Submit a report
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check rate limit
    if (!checkReportRateLimit(user.id)) {
      return NextResponse.json(
        { error: "Too many reports. Please try again later." },
        { status: 429 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { productId, reason, details } = body

    // Validate input
    if (!productId || !reason) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const validReasons = ["inappropriate", "misleading", "duplicate", "spam", "fraud", "offensive", "other"]
    if (!validReasons.includes(reason)) {
      return NextResponse.json({ error: "Invalid reason" }, { status: 400 })
    }

    if (details && details.length > 500) {
      return NextResponse.json({ error: "Details too long (max 500 characters)" }, { status: 400 })
    }

    // Verify product exists
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id")
      .eq("id", productId)
      .single()

    if (productError || !product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // Check if user already reported this product
    const { data: existingReport } = await supabase
      .from("product_reports")
      .select("id")
      .eq("product_id", productId)
      .eq("reporter_id", user.id)
      .eq("status", "pending")
      .single()

    if (existingReport) {
      return NextResponse.json(
        { error: "You have already reported this product" },
        { status: 400 }
      )
    }

    // Submit report
    const result = await serviceSubmitReport({
      productId,
      reason,
      details: details?.trim() || undefined,
    })

    if (!result.success) {
      logger.error("Failed to submit report", { userId: user.id, productId })
      return NextResponse.json({ error: result.message }, { status: 500 })
    }

    // Track analytics event
    logger.info("Product reported", { userId: user.id, productId, reason })

    return NextResponse.json(
      { success: true, reportId: result.reportId, message: result.message },
      { status: 201 }
    )
  } catch (error) {
    logger.error("Error in POST /api/reports", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * GET /api/reports - Get reports (admin only)
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Verify admin status
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single()

    if (!profile?.is_admin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    // Get query parameters
    const url = new URL(request.url)
    const status = url.searchParams.get("status") as any
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 100)
    const offset = parseInt(url.searchParams.get("offset") || "0")

    // Fetch reports
    const result = await serviceGetReports(status, limit, offset)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 })
    }

    return NextResponse.json(result)
  } catch (error) {
    logger.error("Error in GET /api/reports", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
