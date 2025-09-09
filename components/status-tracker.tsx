"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Clock, CheckCircle, AlertCircle, Calendar, TrendingUp, Target, Bell, Edit } from "lucide-react"
import { useApplications } from "@/hooks/use-applications"
import { useNotifications } from "@/hooks/use-notifications"

export function StatusTracker() {
  const { applications, updateApplication, bulkUpdateApplications } = useApplications()
  const { summary, followUps, markFollowedUp, scheduleFollowUp } = useNotifications()
  const [selectedApplications, setSelectedApplications] = useState<string[]>([])
  const [bulkStatus, setBulkStatus] = useState("")
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false)
  const [selectedAppForFollowUp, setSelectedAppForFollowUp] = useState<string | null>(null)

  const statusOptions = [
    { value: "applied", label: "Applied", color: "bg-blue-100 text-blue-800" },
    { value: "interview", label: "Interview", color: "bg-yellow-100 text-yellow-800" },
    { value: "offer", label: "Offer", color: "bg-green-100 text-green-800" },
    { value: "rejected", label: "Rejected", color: "bg-red-100 text-red-800" },
    { value: "accepted", label: "Accepted", color: "bg-purple-100 text-purple-800" },
  ]

  const getStatusColor = (status: string) => {
    return statusOptions.find((opt) => opt.value === status)?.color || "bg-gray-100 text-gray-800"
  }

  const handleStatusUpdate = async (applicationId: string, newStatus: string) => {
    try {
      await updateApplication(applicationId, { status: newStatus })
    } catch (error) {
      console.error("Failed to update status:", error)
    }
  }

  const handleBulkStatusUpdate = async () => {
    if (selectedApplications.length === 0 || !bulkStatus) return

    try {
      await bulkUpdateApplications(selectedApplications, { status: bulkStatus })
      setSelectedApplications([])
      setBulkStatus("")
    } catch (error) {
      console.error("Failed to bulk update status:", error)
    }
  }

  const handleScheduleFollowUp = async (applicationId: string, date: string, notes: string) => {
    try {
      await scheduleFollowUp(applicationId, date, notes)
      setIsScheduleDialogOpen(false)
      setSelectedAppForFollowUp(null)
    } catch (error) {
      console.error("Failed to schedule follow-up:", error)
    }
  }

  const statusCounts = applications.reduce(
    (acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const totalApplications = applications.length
  const activeApplications = applications.filter((app) => ["applied", "interview"].includes(app.status)).length

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalApplications}</div>
            <Progress value={(totalApplications / 100) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Applications</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{activeApplications}</div>
            <Progress value={(activeApplications / totalApplications) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Follow-ups Due</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">{summary?.overdue_follow_ups || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Require attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-1">
              {totalApplications > 0
                ? Math.round((((statusCounts.offer || 0) + (statusCounts.accepted || 0)) / totalApplications) * 100)
                : 0}
              %
            </div>
            <p className="text-xs text-muted-foreground mt-1">Offers received</p>
          </CardContent>
        </Card>
      </div>

      {/* Status Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Application Status Breakdown</CardTitle>
          <CardDescription>Current status distribution of all applications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {statusOptions.map((status) => (
              <div key={status.value} className="text-center">
                <div className="text-2xl font-bold mb-2">{statusCounts[status.value] || 0}</div>
                <Badge className={status.color}>{status.label}</Badge>
                <div className="mt-2">
                  <Progress
                    value={totalApplications > 0 ? ((statusCounts[status.value] || 0) / totalApplications) * 100 : 0}
                    className="h-2"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Bulk Status Updates</CardTitle>
          <CardDescription>Update multiple applications at once</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Label>Select applications to update:</Label>
              <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                {applications.slice(0, 10).map((app) => (
                  <div key={app.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={app.id}
                      checked={selectedApplications.includes(app.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedApplications([...selectedApplications, app.id])
                        } else {
                          setSelectedApplications(selectedApplications.filter((id) => id !== app.id))
                        }
                      }}
                      className="rounded border-border"
                    />
                    <label htmlFor={app.id} className="text-sm">
                      {app.position_title} at {app.company_name}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>New Status:</Label>
              <Select value={bulkStatus} onValueChange={setBulkStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                onClick={handleBulkStatusUpdate}
                disabled={selectedApplications.length === 0 || !bulkStatus}
                className="w-full"
              >
                Update {selectedApplications.length} Applications
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Follow-up Reminders */}
      {followUps && followUps.total_reminders > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-secondary" />
              Follow-up Reminders
            </CardTitle>
            <CardDescription>Applications that need your attention</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {followUps.overdue_follow_ups.map((reminder) => (
              <div
                key={reminder.id}
                className="flex items-center justify-between p-4 border border-border rounded-lg bg-yellow-50"
              >
                <div>
                  <h4 className="font-medium">{reminder.position_title}</h4>
                  <p className="text-sm text-muted-foreground">{reminder.company_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {reminder.reminder_type === "follow_up_due" ? "Follow-up overdue" : "No recent updates"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedAppForFollowUp(reminder.id)
                      setIsScheduleDialogOpen(true)
                    }}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule
                  </Button>
                  <Button size="sm" onClick={() => markFollowedUp(reminder.id)}>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark Done
                  </Button>
                </div>
              </div>
            ))}

            {followUps.stale_applications.map((reminder) => (
              <div
                key={reminder.id}
                className="flex items-center justify-between p-4 border border-border rounded-lg bg-blue-50"
              >
                <div>
                  <h4 className="font-medium">{reminder.position_title}</h4>
                  <p className="text-sm text-muted-foreground">{reminder.company_name}</p>
                  <p className="text-xs text-muted-foreground">No updates in 7+ days</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedAppForFollowUp(reminder.id)
                      setIsScheduleDialogOpen(true)
                    }}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Update
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Schedule Follow-up Dialog */}
      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Follow-up</DialogTitle>
            <DialogDescription>Set a reminder for this application</DialogDescription>
          </DialogHeader>
          <ScheduleFollowUpForm
            onSubmit={(date, notes) => {
              if (selectedAppForFollowUp) {
                handleScheduleFollowUp(selectedAppForFollowUp, date, notes)
              }
            }}
            onCancel={() => {
              setIsScheduleDialogOpen(false)
              setSelectedAppForFollowUp(null)
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ScheduleFollowUpForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (date: string, notes: string) => void
  onCancel: () => void
}) {
  const [date, setDate] = useState("")
  const [notes, setNotes] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (date) {
      onSubmit(date, notes)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="followUpDate">Follow-up Date</Label>
        <Input id="followUpDate" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="followUpNotes">Notes (Optional)</Label>
        <Textarea
          id="followUpNotes"
          placeholder="Add any notes about this follow-up..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Schedule Follow-up</Button>
      </div>
    </form>
  )
}
