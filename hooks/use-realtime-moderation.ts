"use client"

import { useEffect, useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { adminService, type ModerationItem, type AdminStats } from "@/lib/admin-service"

export function useRealtimeModeration(initialStatus = "all", initialPriority = "all") {
  const [items, setItems] = useState<ModerationItem[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState(initialStatus)
  const [priorityFilter, setPriorityFilter] = useState(initialPriority)

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const [queueItems, statsData] = await Promise.all([
        adminService.fetchModerationQueue(
          statusFilter !== "all" ? statusFilter : undefined,
          priorityFilter !== "all" ? priorityFilter : undefined
        ),
        adminService.fetchAdminStats(),
      ])
      setItems(queueItems)
      setStats(statsData)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch moderation data")
    } finally {
      setIsLoading(false)
    }
  }, [statusFilter, priorityFilter])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Real-time subscription
  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel("moderation_updates")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "moderation_queue",
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newItem = mapToModerationItem(payload.new)
            setItems((prev) => [newItem, ...prev])
            // Update stats
            setStats((prev) =>
              prev ? { ...prev, pendingReports: prev.pendingReports + 1 } : prev
            )
          } else if (payload.eventType === "UPDATE") {
            const updatedItem = mapToModerationItem(payload.new)
            setItems((prev) =>
              prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
            )
            // Refetch stats on status changes
            if (payload.old.status !== payload.new.status) {
              adminService.fetchAdminStats().then(setStats)
            }
          } else if (payload.eventType === "DELETE") {
            setItems((prev) => prev.filter((item) => item.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const takeAction = useCallback(
    async (
      itemId: string,
      action: "approve" | "reject" | "warn" | "suspend" | "escalate",
      reason: string,
      adminId: string
    ) => {
      try {
        await adminService.takeAction(itemId, action, reason, adminId)
        // Optimistic update
        setItems((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  status: action === "escalate" ? "escalated" : "resolved",
                  actionTaken: action,
                  resolvedAt: action !== "escalate" ? new Date().toISOString() : null,
                }
              : item
          )
        )
        return true
      } catch {
        return false
      }
    },
    []
  )

  const assignToSelf = useCallback(async (itemId: string, adminId: string) => {
    try {
      await adminService.assignToSelf(itemId, adminId)
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, assignedTo: adminId, status: "in_review" as const }
            : item
        )
      )
      return true
    } catch {
      return false
    }
  }, [])

  const bulkAction = useCallback(
    async (
      itemIds: string[],
      action: "approve" | "reject" | "escalate",
      reason: string,
      adminId: string
    ) => {
      try {
        await adminService.bulkAction(itemIds, action, reason, adminId)
        setItems((prev) =>
          prev.map((item) =>
            itemIds.includes(item.id)
              ? {
                  ...item,
                  status: action === "escalate" ? "escalated" : "resolved",
                  actionTaken: action,
                  resolvedAt: action !== "escalate" ? new Date().toISOString() : null,
                }
              : item
          )
        )
        return true
      } catch {
        return false
      }
    },
    []
  )

  return {
    items,
    stats,
    isLoading,
    error,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    refetch: fetchData,
    takeAction,
    assignToSelf,
    bulkAction,
  }
}

function mapToModerationItem(row: Record<string, unknown>): ModerationItem {
  return {
    id: row.id as string,
    reportId: row.report_id as string,
    status: row.status as ModerationItem["status"],
    priority: row.priority as ModerationItem["priority"],
    assignedTo: row.assigned_to as string | null,
    actionTaken: row.action_taken as string | null,
    notes: row.notes as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    resolvedAt: row.resolved_at as string | null,
    slaExpiresAt: row.sla_expires_at as string | null,
  }
}
