"use client"

import { useState } from "react"
import { formatDistanceToNow } from "date-fns"
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Shield,
  ChevronRight,
  Flag,
  Ban,
  AlertCircle,
  MoreHorizontal,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { useRealtimeModeration } from "@/hooks/use-realtime-moderation"
import { useApp } from "@/lib/store"
import { cn } from "@/lib/utils"

const priorityColors = {
  low: "bg-slate-100 text-slate-700",
  normal: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-700",
  urgent: "bg-red-100 text-red-700",
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-700",
  in_review: "bg-blue-100 text-blue-700",
  resolved: "bg-green-100 text-green-700",
  escalated: "bg-purple-100 text-purple-700",
}

export function ModerationCenter() {
  const { profile } = useApp()
  const {
    items,
    stats,
    isLoading,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    takeAction,
    assignToSelf,
    bulkAction,
  } = useRealtimeModeration()

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [actionDialog, setActionDialog] = useState<{
    open: boolean
    itemId?: string
    action?: "approve" | "reject" | "warn" | "suspend" | "escalate"
  }>({ open: false })
  const [actionReason, setActionReason] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSelectAll = () => {
    if (selectedIds.length === items.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(items.map((item) => item.id))
    }
  }

  const handleSelectItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const handleAction = async () => {
    if (!profile || !actionDialog.action) return

    setIsSubmitting(true)
    try {
      if (actionDialog.itemId) {
        await takeAction(actionDialog.itemId, actionDialog.action, actionReason, profile.id)
      } else if (selectedIds.length > 0 && ["approve", "reject", "escalate"].includes(actionDialog.action)) {
        await bulkAction(
          selectedIds,
          actionDialog.action as "approve" | "reject" | "escalate",
          actionReason,
          profile.id
        )
        setSelectedIds([])
      }
      setActionDialog({ open: false })
      setActionReason("")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAssign = async (itemId: string) => {
    if (!profile) return
    await assignToSelf(itemId, profile.id)
  }

  const getSlaStatus = (slaExpiresAt: string | null) => {
    if (!slaExpiresAt) return null
    const remaining = new Date(slaExpiresAt).getTime() - Date.now()
    if (remaining < 0) return "overdue"
    if (remaining < 60 * 60 * 1000) return "critical" // < 1 hour
    if (remaining < 4 * 60 * 60 * 1000) return "warning" // < 4 hours
    return "ok"
  }

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.pendingReports || 0}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.resolvedToday || 0}</p>
                <p className="text-xs text-muted-foreground">Resolved Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.avgResolutionTime || 0}h</p>
                <p className="text-xs text-muted-foreground">Avg Resolution</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.flaggedUsers || 0}</p>
                <p className="text-xs text-muted-foreground">Flagged Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Bulk Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_review">In Review</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="escalated">Escalated</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-1.5">
            <span className="text-sm font-medium">{selectedIds.length} selected</span>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-green-600 hover:text-green-700"
              onClick={() => setActionDialog({ open: true, action: "approve" })}
            >
              Approve All
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-red-600 hover:text-red-700"
              onClick={() => setActionDialog({ open: true, action: "reject" })}
            >
              Reject All
            </Button>
          </div>
        )}
      </div>

      {/* Live Feed */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
            Live Moderation Feed
          </CardTitle>
          <Checkbox
            checked={selectedIds.length === items.length && items.length > 0}
            onCheckedChange={handleSelectAll}
            aria-label="Select all"
          />
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Shield className="mb-2 h-10 w-10" />
              <p>No items in moderation queue</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {items.map((item) => {
                const slaStatus = getSlaStatus(item.slaExpiresAt)
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-start gap-3 p-4 transition-colors hover:bg-muted/50",
                      selectedIds.includes(item.id) && "bg-muted/30"
                    )}
                  >
                    <Checkbox
                      checked={selectedIds.includes(item.id)}
                      onCheckedChange={() => handleSelectItem(item.id)}
                    />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge className={priorityColors[item.priority]} variant="secondary">
                            {item.priority}
                          </Badge>
                          <Badge className={statusColors[item.status]} variant="secondary">
                            {item.status.replace("_", " ")}
                          </Badge>
                          {slaStatus && slaStatus !== "ok" && (
                            <Badge
                              variant="secondary"
                              className={
                                slaStatus === "overdue"
                                  ? "bg-red-500 text-white"
                                  : slaStatus === "critical"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-700"
                              }
                            >
                              <Clock className="mr-1 h-3 w-3" />
                              {slaStatus === "overdue" ? "SLA Breached" : "SLA Warning"}
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </span>
                      </div>

                      <p className="text-sm">
                        Report ID: <code className="rounded bg-muted px-1 py-0.5 text-xs">{item.reportId.slice(0, 8)}</code>
                      </p>

                      {item.assignedTo && (
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <User className="h-3 w-3" />
                          Assigned to moderator
                        </p>
                      )}

                      {/* Action buttons */}
                      {item.status === "pending" || item.status === "in_review" ? (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {!item.assignedTo && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => handleAssign(item.id)}
                            >
                              <User className="mr-1 h-3 w-3" />
                              Claim
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 border-green-200 bg-green-50 text-xs text-green-700 hover:bg-green-100"
                            onClick={() => setActionDialog({ open: true, itemId: item.id, action: "approve" })}
                          >
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 border-red-200 bg-red-50 text-xs text-red-700 hover:bg-red-100"
                            onClick={() => setActionDialog({ open: true, itemId: item.id, action: "reject" })}
                          >
                            <XCircle className="mr-1 h-3 w-3" />
                            Reject
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => setActionDialog({ open: true, itemId: item.id, action: "warn" })}
                              >
                                <AlertCircle className="mr-2 h-4 w-4 text-amber-500" />
                                Send Warning
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => setActionDialog({ open: true, itemId: item.id, action: "suspend" })}
                              >
                                <Ban className="mr-2 h-4 w-4 text-red-500" />
                                Suspend User
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setActionDialog({ open: true, itemId: item.id, action: "escalate" })}
                              >
                                <Flag className="mr-2 h-4 w-4 text-purple-500" />
                                Escalate
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      ) : (
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <CheckCircle2 className="h-3 w-3" />
                          {item.actionTaken}: {item.notes || "No notes"}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Dialog */}
      <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="capitalize">
              {actionDialog.action} {actionDialog.itemId ? "Report" : `${selectedIds.length} Reports`}
            </DialogTitle>
            <DialogDescription>
              Please provide a reason for this action. This will be logged for compliance.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Enter reason for this action..."
            value={actionReason}
            onChange={(e) => setActionReason(e.target.value)}
            className="min-h-24"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog({ open: false })}>
              Cancel
            </Button>
            <Button
              onClick={handleAction}
              disabled={!actionReason.trim() || isSubmitting}
              className={cn(
                actionDialog.action === "approve" && "bg-green-600 hover:bg-green-700",
                actionDialog.action === "reject" && "bg-red-600 hover:bg-red-700",
                actionDialog.action === "warn" && "bg-amber-600 hover:bg-amber-700",
                actionDialog.action === "suspend" && "bg-red-600 hover:bg-red-700",
                actionDialog.action === "escalate" && "bg-purple-600 hover:bg-purple-700"
              )}
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm {actionDialog.action}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
