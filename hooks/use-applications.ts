"use client"

import { useState, useEffect, useCallback } from "react"
import { apiClient } from "@/lib/api"

export interface JobApplication {
  id: string
  company_name: string
  position_title: string
  job_description?: string
  application_date: string
  status: "applied" | "interview" | "rejected" | "offer" | "accepted"
  salary_range?: string
  location?: string
  job_url?: string
  notes?: string
  contact_person?: string
  contact_email?: string
  follow_up_date?: string
  resume_used?: string
}

export interface ApplicationFilters {
  status?: string
  company?: string
  position?: string
  location?: string
  limit?: number
  skip?: number
}

export function useApplications() {
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [totalCount, setTotalCount] = useState(0)

  const fetchApplications = useCallback(async (filters: ApplicationFilters = {}) => {
    try {
      setLoading(true)
      setError(null)

      const response = await apiClient.getApplications(filters)
      setApplications(response.applications || response)
      setTotalCount(response.total || response.length)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch applications")
    } finally {
      setLoading(false)
    }
  }, [])

  const createApplication = async (data: Partial<JobApplication>) => {
    try {
      const response = await apiClient.createApplication(data)
      await fetchApplications() // Refresh the list
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create application")
      throw err
    }
  }

  const updateApplication = async (id: string, data: Partial<JobApplication>) => {
    try {
      const response = await apiClient.updateApplication(id, data)
      await fetchApplications() // Refresh the list
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update application")
      throw err
    }
  }

  const deleteApplication = async (id: string) => {
    try {
      await apiClient.deleteApplication(id)
      await fetchApplications() // Refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete application")
      throw err
    }
  }

  const bulkUpdateApplications = async (ids: string[], data: Partial<JobApplication>) => {
    try {
      const response = await apiClient.bulkUpdateApplications(ids, data)
      await fetchApplications() // Refresh the list
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to bulk update applications")
      throw err
    }
  }

  const searchApplications = async (searchParams: {
    q?: string
    company?: string
    position?: string
    status?: string
    location?: string
    limit?: number
    skip?: number
  }) => {
    try {
      setLoading(true)
      const response = await apiClient.searchApplications(searchParams)
      setApplications(response.applications)
      setTotalCount(response.pagination?.total || response.applications.length)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to search applications")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [fetchApplications])

  return {
    applications,
    loading,
    error,
    totalCount,
    fetchApplications,
    createApplication,
    updateApplication,
    deleteApplication,
    bulkUpdateApplications,
    searchApplications,
  }
}
