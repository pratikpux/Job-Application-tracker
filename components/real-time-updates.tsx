"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, Clock, TrendingUp, RefreshCw } from "lucide-react"
import { useApplications } from "@/hooks/use-applications"
import { useAnalytics } from "@/hooks/use-analytics"
import { useNotifications } from "@/hooks/use-notifications"

export function RealTimeUpdates() {
  const { applications, fetchApplications } = useApplications()
  const { dashboardData, refreshAnalytics } = useAnalytics()
  const { summary, refreshNotifications } = useNotifications()
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Auto-refresh data every 5 minutes
  useEffect(() => {
    const interval = setInterval(
      async () => {
        await refreshAllData()
      },
      5 * 60 * 1000,
    ) // 5 minutes

    return () => clearInterval(interval)
  }, [])

  const refreshAllData = async () => {
    setIsRefreshing(true)
    try {
      await Promise.all([fetchApplications(), refreshAnalytics(), refreshNotifications()])
      setLastUpdate(new Date())
    } catch (error) {
      console.error("Failed to refresh data:", error)
    } finally {
      setIsRefreshing(false)
    }
  }

  // Recent activity (mock data - in real app, this would come from activity logs)
  const recentActivity = [
    {
      id: 1,
      type: "status_change",
      message: "TechCorp application moved to Interview",
      timestamp: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
      icon: TrendingUp,
      color: "text-green-600",
    },
    {
      id: 2,
      type: "follow_up",
      message: "Follow-up reminder for StartupXYZ",
      timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
      icon: Bell,
      color: "text-yellow-600",
    },
    {
      id: 3,
      type: "application_added",
      message: "New application added: BigTech Co",
      timestamp: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
      icon: Clock,
      color: "text-blue-600",
    },
  ]

  const formatTimeAgo = (date: Date) => {
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`

    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h ago`

    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d ago`
  }

  return (
    <div className="space-y-6">
      {/* Real-time Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Live Dashboard
              </CardTitle>
              <CardDescription>Last updated: {lastUpdate.toLocaleTimeString()}</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={refreshAllData} disabled={isRefreshing}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{applications.length}</div>
              <p className="text-sm text-blue-700">Total Applications</p>
            </div>

            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{summary?.overdue_follow_ups || 0}</div>
              <p className="text-sm text-yellow-700">Pending Follow-ups</p>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{dashboardData?.summary.response_rate || 0}%</div>
              <p className="text-sm text-green-700">Response Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates and changes to your applications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center gap-4 p-3 border border-border rounded-lg">
                <div className={`p-2 rounded-full bg-gray-100 ${activity.color}`}>
                  <activity.icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.message}</p>
                  <p className="text-xs text-muted-foreground">{formatTimeAgo(activity.timestamp)}</p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {activity.type.replace("_", " ")}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Statistics</CardTitle>
          <CardDescription>Key metrics at a glance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-lg font-bold">{applications.filter((app) => app.status === "applied").length}</div>
              <p className="text-xs text-muted-foreground">Applied</p>
            </div>

            <div>
              <div className="text-lg font-bold">{applications.filter((app) => app.status === "interview").length}</div>
              <p className="text-xs text-muted-foreground">Interviews</p>
            </div>

            <div>
              <div className="text-lg font-bold">{applications.filter((app) => app.status === "offer").length}</div>
              <p className="text-xs text-muted-foreground">Offers</p>
            </div>

            <div>
              <div className="text-lg font-bold">{applications.filter((app) => app.status === "rejected").length}</div>
              <p className="text-xs text-muted-foreground">Rejected</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
