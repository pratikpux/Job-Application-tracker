"use client"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api"

export interface DashboardAnalytics {
  summary: {
    total_applications: number
    total_resumes: number
    response_rate: number
    success_rate: number
  }
  status_breakdown: Record<string, number>
  monthly_applications: Array<{
    month: string
    applications: number
  }>
  top_companies: Array<{
    company: string
    applications: number
  }>
  generated_at: string
}

export interface ApplicationTrends {
  period_days: number
  daily_applications: Array<{
    date: string
    applications: number
  }>
  status_trends: Record<string, Record<string, number>>
  analysis_date: string
}

export interface PerformanceMetrics {
  response_times: Record<
    string,
    {
      avg_days: number
      count: number
    }
  >
  top_performing_companies: Array<{
    company: string
    total_applications: number
    successful_applications: number
    success_rate: number
  }>
  generated_at: string
}

export function useAnalytics() {
  const [dashboardData, setDashboardData] = useState<DashboardAnalytics | null>(null)
  const [trendsData, setTrendsData] = useState<ApplicationTrends | null>(null)
  const [performanceData, setPerformanceData] = useState<PerformanceMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDashboardAnalytics = async () => {
    try {
      setLoading(true)
      const data = await apiClient.getDashboardAnalytics()
      setDashboardData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch dashboard analytics")
    } finally {
      setLoading(false)
    }
  }

  const fetchTrends = async (days = 30) => {
    try {
      const data = await apiClient.getApplicationTrends(days)
      setTrendsData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch trends data")
    }
  }

  const fetchPerformanceMetrics = async () => {
    try {
      const data = await apiClient.getPerformanceMetrics()
      setPerformanceData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch performance metrics")
    }
  }

  const refreshAnalytics = async () => {
    await Promise.all([fetchDashboardAnalytics(), fetchTrends(), fetchPerformanceMetrics()])
  }

  useEffect(() => {
    refreshAnalytics()
  }, [])

  return {
    dashboardData,
    trendsData,
    performanceData,
    loading,
    error,
    refreshAnalytics,
    fetchTrends,
  }
}
