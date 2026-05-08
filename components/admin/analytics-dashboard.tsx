"use client"

import { useState, useEffect } from "react"
import { formatDistanceToNow } from "date-fns"
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingBag,
  MessageSquare,
  Flag,
  Clock,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Loader2,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { adminService, type AuditLog, type AdminStats } from "@/lib/admin-service"
import { cn } from "@/lib/utils"

interface ActivityItem {
  id: string
  type: string
  description: string
  timestamp: string
  adminName?: string
}

export function AnalyticsDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [timeRange, setTimeRange] = useState("7d")

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const [statsData, logsData] = await Promise.all([
          adminService.fetchAdminStats(),
          adminService.fetchAuditLogs(20),
        ])
        setStats(statsData)
        setAuditLogs(logsData)
      } catch (err) {
        console.error("Failed to fetch analytics:", err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [timeRange])

  const getActionIcon = (actionType: string) => {
    if (actionType.includes("approve")) return <TrendingUp className="h-4 w-4 text-green-500" />
    if (actionType.includes("reject") || actionType.includes("suspend")) return <TrendingDown className="h-4 w-4 text-red-500" />
    if (actionType.includes("trust")) return <Users className="h-4 w-4 text-blue-500" />
    if (actionType.includes("appeal")) return <FileText className="h-4 w-4 text-purple-500" />
    return <Activity className="h-4 w-4 text-muted-foreground" />
  }

  const formatActionType = (actionType: string) => {
    return actionType
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Time Range Filter */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Platform Analytics</h2>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="24h">Last 24 hours</SelectItem>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="mt-1 text-2xl font-bold">{stats?.totalUsers.toLocaleString() || 0}</p>
                <div className="mt-1 flex items-center gap-1 text-xs text-green-600">
                  <ArrowUpRight className="h-3 w-3" />
                  <span>+12% from last period</span>
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Listings</p>
                <p className="mt-1 text-2xl font-bold">{stats?.activeListings.toLocaleString() || 0}</p>
                <div className="mt-1 flex items-center gap-1 text-xs text-green-600">
                  <ArrowUpRight className="h-3 w-3" />
                  <span>+8% from last period</span>
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                <ShoppingBag className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Reports This Week</p>
                <p className="mt-1 text-2xl font-bold">{stats?.reportsThisWeek || 0}</p>
                <div className="mt-1 flex items-center gap-1 text-xs text-red-600">
                  <ArrowDownRight className="h-3 w-3" />
                  <span>-5% from last period</span>
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                <Flag className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Appeals</p>
                <p className="mt-1 text-2xl font-bold">{stats?.appealsPending || 0}</p>
                <div className="mt-1 flex items-center gap-1 text-xs text-amber-600">
                  <Clock className="h-3 w-3" />
                  <span>Needs attention</span>
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <MessageSquare className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two Column Layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Moderation Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Moderation Performance
            </CardTitle>
            <CardDescription>Key moderation metrics for the selected period</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="text-sm text-muted-foreground">Pending Queue</p>
                <p className="text-2xl font-bold">{stats?.pendingReports || 0}</p>
              </div>
              <Badge variant={stats?.pendingReports && stats.pendingReports > 10 ? "destructive" : "secondary"}>
                {stats?.pendingReports && stats.pendingReports > 10 ? "High" : "Normal"}
              </Badge>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="text-sm text-muted-foreground">Resolved Today</p>
                <p className="text-2xl font-bold text-green-600">{stats?.resolvedToday || 0}</p>
              </div>
              <TrendingUp className="h-5 w-5 text-green-500" />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="text-sm text-muted-foreground">Avg Resolution Time</p>
                <p className="text-2xl font-bold">{stats?.avgResolutionTime || 0}h</p>
              </div>
              <Badge variant="secondary">
                {stats?.avgResolutionTime && stats.avgResolutionTime < 4 ? "Good" : "Needs Improvement"}
              </Badge>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="text-sm text-muted-foreground">Flagged Users</p>
                <p className="text-2xl font-bold text-amber-600">{stats?.flaggedUsers || 0}</p>
              </div>
              <TrendingDown className="h-5 w-5 text-amber-500" />
            </div>
          </CardContent>
        </Card>

        {/* Recent Admin Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent Admin Activity
            </CardTitle>
            <CardDescription>Latest moderation actions and changes</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {auditLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Activity className="mb-2 h-8 w-8" />
                <p className="text-sm">No recent activity</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {auditLogs.slice(0, 8).map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                      {getActionIcon(log.actionType)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{formatActionType(log.actionType)}</p>
                      <p className="text-xs text-muted-foreground">
                        {log.adminName || "Admin"} {log.reason && `- ${log.reason.slice(0, 50)}...`}
                      </p>
                    </div>
                    <span className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Trust Score Distribution (Placeholder for chart) */}
      <Card>
        <CardHeader>
          <CardTitle>Trust Score Distribution</CardTitle>
          <CardDescription>Overview of user trust levels across the platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="rounded-lg border p-4 text-center">
              <div className="mx-auto mb-2 h-16 w-16 rounded-full bg-green-100 p-4">
                <div className="h-full w-full rounded-full bg-green-500" />
              </div>
              <p className="text-2xl font-bold text-green-600">68%</p>
              <p className="text-xs text-muted-foreground">High Trust (80+)</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <div className="mx-auto mb-2 h-16 w-16 rounded-full bg-yellow-100 p-4">
                <div className="h-full w-full rounded-full bg-yellow-500" />
              </div>
              <p className="text-2xl font-bold text-yellow-600">22%</p>
              <p className="text-xs text-muted-foreground">Medium (60-79)</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <div className="mx-auto mb-2 h-16 w-16 rounded-full bg-orange-100 p-4">
                <div className="h-full w-full rounded-full bg-orange-500" />
              </div>
              <p className="text-2xl font-bold text-orange-600">7%</p>
              <p className="text-xs text-muted-foreground">Low (40-59)</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <div className="mx-auto mb-2 h-16 w-16 rounded-full bg-red-100 p-4">
                <div className="h-full w-full rounded-full bg-red-500" />
              </div>
              <p className="text-2xl font-bold text-red-600">3%</p>
              <p className="text-xs text-muted-foreground">Critical (&lt;40)</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Full Audit Log */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Audit Trail
          </CardTitle>
          <CardDescription>Complete log of all admin actions for compliance</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Action</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Admin</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Entity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Reason</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {getActionIcon(log.actionType)}
                        <span className="text-sm">{formatActionType(log.actionType)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">{log.adminName || "System"}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="font-mono text-xs">
                        {log.entityType}
                      </Badge>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-sm text-muted-foreground">
                      {log.reason || "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
