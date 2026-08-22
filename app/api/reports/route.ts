/**
 * Report API Endpoint
 * POST /api/reports - Submit a product report
 * GET /api/reports - Get reports (admin only)
 */

import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { logger } from "@/lib/logger"
import { getReports as serviceGetReports } from "@/lib/report-service"
import { z } from "zod"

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

    const body = await request.json()
    const parsed = z.object({
      productId: z.string().uuid(),
      reason: z.enum(["inappropriate", "misleading", "duplicate", "spam", "fraud", "offensive", "other"]),
      details: z.string().trim().max(500).optional(),
    }).safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid report details" }, { status: 400 })
    }

    const { productId, reason, details } = parsed.data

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

    const { data: report, error: reportError } = await supabase
      .from("product_reports")
      .insert({ product_id: productId, reporter_id: user.id, reason, details: details || null })
      .select("id")
      .single()

    if (reportError) {
      logger.error("Failed to submit report", { userId: user.id, productId, error: reportError.message })
      return NextResponse.json({ error: "Unable to submit report" }, { status: 500 })
    }

    logger.info("Product reported", { userId: user.id, productId, reason })
    return NextResponse.json(
      { success: true, reportId: report.id, message: "Report submitted successfully." },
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
