"use client"

import { useState, useEffect, useCallback } from "react"
import { formatDistanceToNow } from "date-fns"
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  User,
  Search,
  ChevronDown,
  Loader2,
  Plus,
  X,
  BadgeCheck,
  Clock,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
import { Progress } from "@/components/ui/progress"
import { adminService, type TrustScore } from "@/lib/admin-service"
import { useApp } from "@/lib/store"
import { cn } from "@/lib/utils"

const RISK_FLAGS = [
  { value: "suspicious_activity", label: "Suspicious Activity", color: "bg-amber-100 text-amber-700" },
  { value: "multiple_reports", label: "Multiple Reports", color: "bg-red-100 text-red-700" },
  { value: "unverified_identity", label: "Unverified Identity", color: "bg-slate-100 text-slate-700" },
  { value: "payment_issues", label: "Payment Issues", color: "bg-orange-100 text-orange-700" },
  { value: "spam_behavior", label: "Spam Behavior", color: "bg-purple-100 text-purple-700" },
  { value: "fake_listings", label: "Fake Listings", color: "bg-red-100 text-red-700" },
]

const verificationColors = {
  unverified: "bg-slate-100 text-slate-700",
  pending: "bg-yellow-100 text-yellow-700",
  verified: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
}

export function TrustDashboard() {
  const { profile } = useApp()
  const [scores, setScores] = useState<TrustScore[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"score" | "risk" | "reports">("score")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [selectedUser, setSelectedUser] = useState<TrustScore | null>(null)
  const [flagDialog, setFlagDialog] = useState<{ open: boolean; userId?: string; action?: "add" | "remove"; flag?: string }>({ open: false })
  const [adjustDialog, setAdjustDialog] = useState<{ open: boolean; userId?: string; currentScore?: number }>({ open: false })
  const [newScore, setNewScore] = useState("")
  const [adjustReason, setAdjustReason] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchScores = useCallback(async () => {
    try {
      setIsLoading(true)
      const data = await adminService.fetchTrustScores(sortBy, sortOrder)
      setScores(data)
    } catch (err) {
      console.error("Failed to fetch trust scores:", err)
    } finally {
      setIsLoading(false)
    }
  }, [sortBy, sortOrder])

  useEffect(() => {
    fetchScores()
  }, [fetchScores])

  const filteredScores = scores.filter(
    (s) =>
      !searchQuery ||
      s.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.userId.includes(searchQuery)
  )

  const handleAddFlag = async (userId: string, flag: string) => {
    if (!profile) return
    setIsSubmitting(true)
    try {
      await adminService.addRiskFlag(userId, flag, profile.id)
      setScores((prev) =>
        prev.map((s) =>
          s.userId === userId ? { ...s, riskFlags: [...s.riskFlags, flag] } : s
        )
      )
      setFlagDialog({ open: false })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRemoveFlag = async (userId: string, flag: string) => {
    if (!profile) return
    setIsSubmitting(true)
    try {
      await adminService.removeRiskFlag(userId, flag, profile.id)
      setScores((prev) =>
        prev.map((s) =>
          s.userId === userId ? { ...s, riskFlags: s.riskFlags.filter((f) => f !== flag) } : s
        )
      )
      setFlagDialog({ open: false })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAdjustScore = async () => {
    if (!profile || !adjustDialog.userId || !newScore) return
    setIsSubmitting(true)
    try {
      await adminService.updateTrustScore(
        adjustDialog.userId,
        { baseScore: parseFloat(newScore) },
        profile.id,
        adjustReason
      )
      setScores((prev) =>
        prev.map((s) =>
          s.userId === adjustDialog.userId ? { ...s, baseScore: parseFloat(newScore) } : s
        )
      )
      setAdjustDialog({ open: false })
      setNewScore("")
      setAdjustReason("")
    } finally {
      setIsSubmitting(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    if (score >= 40) return "text-orange-600"
    return "text-red-600"
  }

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <ShieldCheck className="h-5 w-5 text-green-600" />
    if (score >= 60) return <Shield className="h-5 w-5 text-yellow-600" />
    return <ShieldAlert className="h-5 w-5 text-red-600" />
  }

  // Summary stats
  const totalUsers = scores.length
  const highTrust = scores.filter((s) => s.baseScore >= 80).length
  const lowTrust = scores.filter((s) => s.baseScore < 40).length
  const flaggedCount = scores.filter((s) => s.riskFlags.length > 0).length

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalUsers}</p>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{highTrust}</p>
                <p className="text-xs text-muted-foreground">High Trust</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                <TrendingDown className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{lowTrust}</p>
                <p className="text-xs text-muted-foreground">Low Trust</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{flaggedCount}</p>
                <p className="text-xs text-muted-foreground">Flagged Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 md:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="score">Trust Score</SelectItem>
            <SelectItem value="risk">Risk Level</SelectItem>
            <SelectItem value="reports">Reports</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
        >
          {sortOrder === "desc" ? "Highest First" : "Lowest First"}
          <ChevronDown className={cn("ml-1 h-4 w-4 transition-transform", sortOrder === "asc" && "rotate-180")} />
        </Button>
      </div>

      {/* User Trust Scores Table */}
      <Card>
        <CardHeader>
          <CardTitle>User Trust Scores</CardTitle>
          <CardDescription>
            Monitor and manage user reputation scores and risk flags
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredScores.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <User className="mb-2 h-10 w-10" />
              <p>No users found</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredScores.map((score) => (
                <div
                  key={score.id}
                  className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{score.userName || "Unknown"}</p>
                      <Badge className={verificationColors[score.verificationStatus]} variant="secondary">
                        {score.verificationStatus === "verified" && <BadgeCheck className="mr-1 h-3 w-3" />}
                        {score.verificationStatus}
                      </Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      {score.riskFlags.map((flag) => {
                        const flagInfo = RISK_FLAGS.find((f) => f.value === flag)
                        return (
                          <Badge
                            key={flag}
                            variant="secondary"
                            className={cn("cursor-pointer", flagInfo?.color)}
                            onClick={() => setFlagDialog({ open: true, userId: score.userId, action: "remove", flag })}
                          >
                            {flagInfo?.label || flag}
                            <X className="ml-1 h-3 w-3" />
                          </Badge>
                        )
                      })}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-6 w-6 rounded-full p-0">
                            <Plus className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          {RISK_FLAGS.filter((f) => !score.riskFlags.includes(f.value)).map((flag) => (
                            <DropdownMenuItem
                              key={flag.value}
                              onClick={() => handleAddFlag(score.userId, flag.value)}
                            >
                              {flag.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-2">
                      {getScoreIcon(score.baseScore)}
                      <span className={cn("text-xl font-bold", getScoreColor(score.baseScore))}>
                        {score.baseScore.toFixed(0)}
                      </span>
                    </div>
                    <Progress
                      value={score.baseScore}
                      className="h-1.5 w-20"
                    />
                  </div>

                  <div className="hidden text-right text-sm text-muted-foreground md:block">
                    <p>{score.transactionsTotal} txns</p>
                    <p>{score.reportsAgainst} reports</p>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        Actions
                        <ChevronDown className="ml-1 h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedUser(score)}>
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setAdjustDialog({ open: true, userId: score.userId, currentScore: score.baseScore })}
                      >
                        Adjust Score
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() =>
                          adminService.updateTrustScore(
                            score.userId,
                            { verificationStatus: "verified" },
                            profile!.id,
                            "Manual verification"
                          )
                        }
                      >
                        Verify User
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* User Detail Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>User Trust Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                  <User className="h-7 w-7 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-semibold">{selectedUser.userName}</p>
                  <Badge className={verificationColors[selectedUser.verificationStatus]}>
                    {selectedUser.verificationStatus}
                  </Badge>
                </div>
                <div className="ml-auto text-right">
                  <p className={cn("text-3xl font-bold", getScoreColor(selectedUser.baseScore))}>
                    {selectedUser.baseScore.toFixed(0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Trust Score</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-lg border p-4">
                <div>
                  <p className="text-sm text-muted-foreground">Listings</p>
                  <p className="font-semibold">{selectedUser.listingsCompleted}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Transactions</p>
                  <p className="font-semibold">{selectedUser.transactionsTotal}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Positive Reviews</p>
                  <p className="font-semibold text-green-600">+{selectedUser.positiveReviews}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Negative Reviews</p>
                  <p className="font-semibold text-red-600">-{selectedUser.negativeReviews}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Reports Filed</p>
                  <p className="font-semibold">{selectedUser.reportsFiled}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Reports Against</p>
                  <p className="font-semibold text-red-600">{selectedUser.reportsAgainst}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Suspensions</p>
                  <p className="font-semibold">{selectedUser.suspensions}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Last Violation</p>
                  <p className="font-semibold">
                    {selectedUser.lastViolationAt
                      ? formatDistanceToNow(new Date(selectedUser.lastViolationAt), { addSuffix: true })
                      : "Never"}
                  </p>
                </div>
              </div>

              {selectedUser.riskFlags.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium">Risk Flags</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedUser.riskFlags.map((flag) => {
                      const flagInfo = RISK_FLAGS.find((f) => f.value === flag)
                      return (
                        <Badge key={flag} className={flagInfo?.color}>
                          {flagInfo?.label || flag}
                        </Badge>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                Member since {formatDistanceToNow(new Date(selectedUser.createdAt), { addSuffix: true })}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Adjust Score Dialog */}
      <Dialog open={adjustDialog.open} onOpenChange={(open) => setAdjustDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Trust Score</DialogTitle>
            <DialogDescription>
              Current score: {adjustDialog.currentScore?.toFixed(0)}. Changes will be logged.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="number"
              min="0"
              max="100"
              placeholder="New score (0-100)"
              value={newScore}
              onChange={(e) => setNewScore(e.target.value)}
            />
            <Textarea
              placeholder="Reason for adjustment (required)..."
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              className="min-h-20"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustDialog({ open: false })}>
              Cancel
            </Button>
            <Button
              onClick={handleAdjustScore}
              disabled={!newScore || !adjustReason.trim() || isSubmitting}
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Flag Confirmation */}
      <Dialog open={flagDialog.open && flagDialog.action === "remove"} onOpenChange={(open) => setFlagDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Risk Flag</DialogTitle>
            <DialogDescription>
              Remove &quot;{RISK_FLAGS.find((f) => f.value === flagDialog.flag)?.label}&quot; from this user?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFlagDialog({ open: false })}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => flagDialog.userId && flagDialog.flag && handleRemoveFlag(flagDialog.userId, flagDialog.flag)}
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Remove Flag
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
