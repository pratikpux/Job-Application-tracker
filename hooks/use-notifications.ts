"use client"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api"

export interface NotificationSummary {
  overdue_follow_ups: number
  stale_applications: number
  upcoming_interviews: number
  total_notifications: number
  generated_at: string
}

export interface FollowUpReminder {
  id: string
  company_name: string
  position_title: string
  status: string
  reminder_type: "follow_up_due" | "no_recent_update"
  application_date: string
  follow_up_date?: string
}

export function useNotifications() {
  const [summary, setSummary] = useState<NotificationSummary | null>(null)
  const [followUps, setFollowUps] = useState<{
    overdue_follow_ups: FollowUpReminder[]
    stale_applications: FollowUpReminder[]
    total_reminders: number
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchNotificationSummary = async () => {
    try {
      const data = await apiClient.getNotificationSummary()
      setSummary(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch notification summary")
    }
  }

  const fetchFollowUpReminders = async () => {
    try {
      const data = await apiClient.getFollowUpReminders()
      setFollowUps(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch follow-up reminders")
    }
  }

  const markFollowedUp = async (applicationId: string) => {
    try {
      await apiClient.markFollowedUp(applicationId)
      // Refresh data after marking as followed up
      await Promise.all([fetchNotificationSummary(), fetchFollowUpReminders()])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to mark as followed up")
      throw err
    }
  }

  const scheduleFollowUp = async (applicationId: string, date: string, notes?: string) => {
    try {
      await apiClient.scheduleFollowUp(applicationId, date, notes)
      // Refresh data after scheduling follow-up
      await Promise.all([fetchNotificationSummary(), fetchFollowUpReminders()])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to schedule follow-up")
      throw err
    }
  }

  const refreshNotifications = async () => {
    setLoading(true)
    try {
      await Promise.all([fetchNotificationSummary(), fetchFollowUpReminders()])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshNotifications()
  }, [])

  return {
    summary,
    followUps,
    loading,
    error,
    markFollowedUp,
    scheduleFollowUp,
    refreshNotifications,
  }
}
