"use client"

import { createClient } from "@/lib/supabase/client"

export interface ModerationItem {
  id: string
  reportId: string
  status: "pending" | "in_review" | "resolved" | "escalated"
  priority: "low" | "normal" | "high" | "urgent"
  assignedTo: string | null
  actionTaken: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
  slaExpiresAt: string | null
  // Joined data
  reporterName?: string
  reportedUserName?: string
  reason?: string
  entityType?: string
  entityId?: string
}

export interface TrustScore {
  id: string
  userId: string
  userName?: string
  userEmail?: string
  baseScore: number
  listingsCompleted: number
  transactionsTotal: number
  positiveReviews: number
  negativeReviews: number
  reportsFiled: number
  reportsAgainst: number
  suspensions: number
  lastViolationAt: string | null
  riskFlags: string[]
  verificationStatus: "unverified" | "pending" | "verified" | "rejected"
  createdAt: string
  updatedAt: string
}

export interface AuditLog {
  id: string
  adminId: string
  adminName?: string
  actionType: string
  entityType: string
  entityId: string | null
  previousValues: Record<string, unknown> | null
  newValues: Record<string, unknown> | null
  reason: string | null
  ipAddress: string | null
  createdAt: string
}

export interface Appeal {
  id: string
  userId: string
  userName?: string
  actionType: string
  entityId: string | null
  reason: string
  status: "pending" | "approved" | "rejected"
  reviewedBy: string | null
  reviewerName?: string
  decision: string | null
  decisionReason: string | null
  createdAt: string
  updatedAt: string
}

export interface AdminStats {
  pendingReports: number
  resolvedToday: number
  avgResolutionTime: number
  totalUsers: number
  flaggedUsers: number
  activeListings: number
  reportsThisWeek: number
  appealsPending: number
}

class AdminService {
  private get supabase() {
    return createClient()
  }

  // Moderation Queue
  async fetchModerationQueue(
    status?: string,
    priority?: string,
    limit = 50
  ): Promise<ModerationItem[]> {
    let query = this.supabase
      .from("moderation_queue")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit)

    if (status && status !== "all") {
      query = query.eq("status", status)
    }
    if (priority && priority !== "all") {
      query = query.eq("priority", priority)
    }

    const { data, error } = await query

    if (error) throw error

    return (data || []).map((item) => ({
      id: item.id,
      reportId: item.report_id,
      status: item.status,
      priority: item.priority,
      assignedTo: item.assigned_to,
      actionTaken: item.action_taken,
      notes: item.notes,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
      resolvedAt: item.resolved_at,
      slaExpiresAt: item.sla_expires_at,
    }))
  }

  async takeAction(
    queueItemId: string,
    action: "approve" | "reject" | "warn" | "suspend" | "escalate",
    reason: string,
    adminId: string
  ): Promise<void> {
    const now = new Date().toISOString()

    // Update moderation queue
    const { error: queueError } = await this.supabase
      .from("moderation_queue")
      .update({
        status: action === "escalate" ? "escalated" : "resolved",
        action_taken: action,
        notes: reason,
        resolved_at: action !== "escalate" ? now : null,
        updated_at: now,
      })
      .eq("id", queueItemId)

    if (queueError) throw queueError

    // Log the action
    await this.logAction(adminId, `moderation_${action}`, "moderation_queue", queueItemId, null, { action, reason }, reason)
  }

  async assignToSelf(queueItemId: string, adminId: string): Promise<void> {
    const { error } = await this.supabase
      .from("moderation_queue")
      .update({
        assigned_to: adminId,
        status: "in_review",
        updated_at: new Date().toISOString(),
      })
      .eq("id", queueItemId)

    if (error) throw error
  }

  async bulkAction(
    queueItemIds: string[],
    action: "approve" | "reject" | "escalate",
    reason: string,
    adminId: string
  ): Promise<void> {
    const now = new Date().toISOString()

    const { error } = await this.supabase
      .from("moderation_queue")
      .update({
        status: action === "escalate" ? "escalated" : "resolved",
        action_taken: action,
        notes: reason,
        resolved_at: action !== "escalate" ? now : null,
        updated_at: now,
      })
      .in("id", queueItemIds)

    if (error) throw error

    // Log bulk action
    await this.logAction(adminId, `bulk_${action}`, "moderation_queue", null, null, { ids: queueItemIds, action, reason }, reason)
  }

  // Trust Scores
  async fetchTrustScores(
    sortBy: "score" | "risk" | "reports" = "score",
    order: "asc" | "desc" = "desc",
    limit = 100
  ): Promise<TrustScore[]> {
    const orderColumn = sortBy === "score" ? "base_score" : sortBy === "risk" ? "reports_against" : "reports_against"

    const { data, error } = await this.supabase
      .from("trust_scores")
      .select(`
        *,
        profiles:user_id (name, phone)
      `)
      .order(orderColumn, { ascending: order === "asc" })
      .limit(limit)

    if (error) throw error

    return (data || []).map((item) => ({
      id: item.id,
      userId: item.user_id,
      userName: (item.profiles as any)?.name || "Unknown",
      baseScore: parseFloat(item.base_score),
      listingsCompleted: item.listings_completed,
      transactionsTotal: item.transactions_total,
      positiveReviews: item.positive_reviews,
      negativeReviews: item.negative_reviews,
      reportsFiled: item.reports_filed,
      reportsAgainst: item.reports_against,
      suspensions: item.suspensions,
      lastViolationAt: item.last_violation_at,
      riskFlags: item.risk_flags || [],
      verificationStatus: item.verification_status,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }))
  }

  async updateTrustScore(
    userId: string,
    updates: Partial<{
      baseScore: number
      riskFlags: string[]
      verificationStatus: string
    }>,
    adminId: string,
    reason: string
  ): Promise<void> {
    const dbUpdates: Record<string, unknown> = { updated_at: new Date().toISOString() }
    
    if (updates.baseScore !== undefined) dbUpdates.base_score = updates.baseScore
    if (updates.riskFlags !== undefined) dbUpdates.risk_flags = updates.riskFlags
    if (updates.verificationStatus !== undefined) dbUpdates.verification_status = updates.verificationStatus

    const { error } = await this.supabase
      .from("trust_scores")
      .update(dbUpdates)
      .eq("user_id", userId)

    if (error) throw error

    await this.logAction(adminId, "update_trust_score", "trust_scores", userId, null, updates, reason)
  }

  async addRiskFlag(userId: string, flag: string, adminId: string): Promise<void> {
    // Get current flags
    const { data: current } = await this.supabase
      .from("trust_scores")
      .select("risk_flags")
      .eq("user_id", userId)
      .single()

    const currentFlags = current?.risk_flags || []
    if (!currentFlags.includes(flag)) {
      const newFlags = [...currentFlags, flag]
      await this.updateTrustScore(userId, { riskFlags: newFlags }, adminId, `Added risk flag: ${flag}`)
    }
  }

  async removeRiskFlag(userId: string, flag: string, adminId: string): Promise<void> {
    const { data: current } = await this.supabase
      .from("trust_scores")
      .select("risk_flags")
      .eq("user_id", userId)
      .single()

    const currentFlags = current?.risk_flags || []
    const newFlags = currentFlags.filter((f: string) => f !== flag)
    await this.updateTrustScore(userId, { riskFlags: newFlags }, adminId, `Removed risk flag: ${flag}`)
  }

  // Audit Logs
  async logAction(
    adminId: string,
    actionType: string,
    entityType: string,
    entityId: string | null,
    previousValues: Record<string, unknown> | null,
    newValues: Record<string, unknown> | null,
    reason: string | null
  ): Promise<void> {
    const { error } = await this.supabase.from("audit_logs").insert({
      admin_id: adminId,
      action_type: actionType,
      entity_type: entityType,
      entity_id: entityId,
      previous_values: previousValues,
      new_values: newValues,
      reason,
    })

    if (error) console.error("Failed to log action:", error)
  }

  async fetchAuditLogs(
    limit = 100,
    entityType?: string,
    adminId?: string
  ): Promise<AuditLog[]> {
    let query = this.supabase
      .from("audit_logs")
      .select(`
        *,
        profiles:admin_id (name)
      `)
      .order("created_at", { ascending: false })
      .limit(limit)

    if (entityType) query = query.eq("entity_type", entityType)
    if (adminId) query = query.eq("admin_id", adminId)

    const { data, error } = await query

    if (error) throw error

    return (data || []).map((item) => ({
      id: item.id,
      adminId: item.admin_id,
      adminName: (item.profiles as any)?.name || "Unknown",
      actionType: item.action_type,
      entityType: item.entity_type,
      entityId: item.entity_id,
      previousValues: item.previous_values,
      newValues: item.new_values,
      reason: item.reason,
      ipAddress: item.ip_address,
      createdAt: item.created_at,
    }))
  }

  // Appeals
  async fetchAppeals(status?: string, limit = 50): Promise<Appeal[]> {
    let query = this.supabase
      .from("appeals")
      .select(`
        *,
        user:user_id (name),
        reviewer:reviewed_by (name)
      `)
      .order("created_at", { ascending: false })
      .limit(limit)

    if (status && status !== "all") {
      query = query.eq("status", status)
    }

    const { data, error } = await query

    if (error) throw error

    return (data || []).map((item) => ({
      id: item.id,
      userId: item.user_id,
      userName: (item.user as any)?.name || "Unknown",
      actionType: item.action_type,
      entityId: item.entity_id,
      reason: item.reason,
      status: item.status,
      reviewedBy: item.reviewed_by,
      reviewerName: (item.reviewer as any)?.name,
      decision: item.decision,
      decisionReason: item.decision_reason,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }))
  }

  async resolveAppeal(
    appealId: string,
    decision: "approved" | "rejected",
    decisionReason: string,
    adminId: string
  ): Promise<void> {
    const { error } = await this.supabase
      .from("appeals")
      .update({
        status: decision,
        decision,
        decision_reason: decisionReason,
        reviewed_by: adminId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", appealId)

    if (error) throw error

    await this.logAction(adminId, `appeal_${decision}`, "appeals", appealId, null, { decision, decisionReason }, decisionReason)
  }

  // Analytics
  async fetchAdminStats(): Promise<AdminStats> {
    const supabase = this.supabase

    const [
      pendingQueue,
      resolvedToday,
      totalUsers,
      flaggedUsers,
      activeListings,
      reportsWeek,
      appealsPending,
    ] = await Promise.all([
      supabase.from("moderation_queue").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("moderation_queue").select("id", { count: "exact", head: true })
        .eq("status", "resolved")
        .gte("resolved_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("trust_scores").select("id", { count: "exact", head: true })
        .not("risk_flags", "eq", "{}"),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("moderation_queue").select("id", { count: "exact", head: true })
        .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()),
      supabase.from("appeals").select("id", { count: "exact", head: true }).eq("status", "pending"),
    ])

    return {
      pendingReports: pendingQueue.count || 0,
      resolvedToday: resolvedToday.count || 0,
      avgResolutionTime: 2.5, // Would need more complex query
      totalUsers: totalUsers.count || 0,
      flaggedUsers: flaggedUsers.count || 0,
      activeListings: activeListings.count || 0,
      reportsThisWeek: reportsWeek.count || 0,
      appealsPending: appealsPending.count || 0,
    }
  }
}

export const adminService = new AdminService()
