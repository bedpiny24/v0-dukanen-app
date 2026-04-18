/**
 * Report Service - Backend API integration
 */

import { createClient } from "@/lib/supabase/client"
import { logger } from "@/lib/logger"

export interface ReportPayload {
  productId: string
  reason: "inappropriate" | "misleading" | "duplicate" | "spam" | "fraud" | "offensive" | "other"
  details?: string
  reportedAt?: Date
}

export interface ReportResponse {
  success: boolean
  reportId?: string
  message: string
}

/**
 * Submit a report to the backend
 */
export async function submitReport(payload: ReportPayload): Promise<ReportResponse> {
  try {
    const supabase = createClient()

    // Validate required fields
    if (!payload.productId || !payload.reason) {
      throw new Error("Missing required fields: productId, reason")
    }

    // Insert report record
    const { data, error } = await supabase
      .from("product_reports")
      .insert([
        {
          product_id: payload.productId,
          reason: payload.reason,
          details: payload.details || null,
          status: "pending",
          reported_at: payload.reportedAt || new Date(),
        },
      ])
      .select("id")
      .single()

    if (error) {
      logger.error("Failed to submit report", error)
      throw error
    }

    logger.info("Report submitted successfully", { reportId: data?.id })

    return {
      success: true,
      reportId: data?.id,
      message: "Report submitted successfully. Thank you for helping keep our platform safe.",
    }
  } catch (error) {
    logger.error("Error submitting report", error)
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to submit report. Please try again.",
    }
  }
}

/**
 * Get reports for admin dashboard (admin only)
 */
export async function getReports(
  status?: "pending" | "resolved" | "dismissed",
  limit: number = 50,
  offset: number = 0
) {
  try {
    const supabase = createClient()

    // Verify admin status first
    const { data: user } = await supabase.auth.getUser()
    if (!user?.user) {
      throw new Error("Unauthorized: User not authenticated")
    }

    // Check if user is admin in profiles table
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.user.id)
      .single()

    if (!profile?.is_admin) {
      throw new Error("Unauthorized: Admin access required")
    }

    let query = supabase
      .from("product_reports")
      .select(
        `
        id,
        product_id,
        reason,
        details,
        status,
        reported_at,
        products(title, image_url),
        profiles(name, phone)
      `
      )
      .order("reported_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }

    const { data, error } = await query.range(offset, offset + limit - 1)

    if (error) throw error

    return { success: true, data, count: data?.length || 0 }
  } catch (error) {
    logger.error("Error fetching reports", error)
    return { success: false, error: error instanceof Error ? error.message : "Failed to fetch reports" }
  }
}

/**
 * Update report status (admin only)
 */
export async function updateReportStatus(
  reportId: string,
  status: "pending" | "resolved" | "dismissed",
  adminNotes?: string
): Promise<ReportResponse> {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from("product_reports")
      .update({
        status,
        admin_notes: adminNotes || null,
        resolved_at: new Date(),
      })
      .eq("id", reportId)
      .select("id")
      .single()

    if (error) throw error

    logger.info("Report status updated", { reportId, newStatus: status })

    return {
      success: true,
      reportId: data?.id,
      message: `Report marked as ${status}`,
    }
  } catch (error) {
    logger.error("Error updating report status", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to update report status",
    }
  }
}

/**
 * Get report statistics (admin only)
 */
export async function getReportStats() {
  try {
    const supabase = createClient()

    // Verify admin status
    const { data: user } = await supabase.auth.getUser()
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user?.user?.id)
      .single()

    if (!profile?.is_admin) {
      throw new Error("Unauthorized")
    }

    // Get stats
    const { data: allReports } = await supabase
      .from("product_reports")
      .select("status, reason")

    const stats = {
      total: allReports?.length || 0,
      pending: allReports?.filter((r) => r.status === "pending").length || 0,
      resolved: allReports?.filter((r) => r.status === "resolved").length || 0,
      dismissed: allReports?.filter((r) => r.status === "dismissed").length || 0,
      byReason: {} as Record<string, number>,
    }

    // Count by reason
    allReports?.forEach((report) => {
      stats.byReason[report.reason] = (stats.byReason[report.reason] || 0) + 1
    })

    return { success: true, stats }
  } catch (error) {
    logger.error("Error fetching report stats", error)
    return { success: false, error: "Failed to fetch report statistics" }
  }
}
