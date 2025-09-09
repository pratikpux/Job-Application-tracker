// API client for job tracker backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error("API request failed:", error)
      throw error
    }
  }

  // Applications API
  async getApplications(params?: {
    status?: string
    company?: string
    limit?: number
    skip?: number
  }) {
    const searchParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString())
        }
      })
    }

    return this.request(`/api/applications?${searchParams}`)
  }

  async createApplication(data: any) {
    return this.request("/api/applications", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateApplication(id: string, data: any) {
    return this.request(`/api/applications/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async deleteApplication(id: string) {
    return this.request(`/api/applications/${id}`, {
      method: "DELETE",
    })
  }

  // Analytics API
  async getDashboardAnalytics() {
    return this.request("/api/analytics/dashboard")
  }

  async getApplicationTrends(days = 30) {
    return this.request(`/api/analytics/trends?days=${days}`)
  }

  async getPerformanceMetrics() {
    return this.request("/api/analytics/performance")
  }

  async getSalaryInsights() {
    return this.request("/api/analytics/salary-insights")
  }

  // Search API
  async searchApplications(params: {
    q?: string
    company?: string
    position?: string
    status?: string
    location?: string
    limit?: number
    skip?: number
  }) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, value.toString())
      }
    })

    return this.request(`/api/search/applications?${searchParams}`)
  }

  async getSearchSuggestions(field: string, query?: string) {
    const params = new URLSearchParams({ field })
    if (query) params.append("q", query)

    return this.request(`/api/search/suggestions?${params}`)
  }

  async bulkUpdateApplications(ids: string[], data: any) {
    return this.request("/api/search/bulk-update", {
      method: "POST",
      body: JSON.stringify({
        application_ids: ids,
        update_data: data,
      }),
    })
  }

  // Resume API
  async uploadResume(file: File) {
    const formData = new FormData()
    formData.append("file", file)

    return this.request("/api/resumes/upload", {
      method: "POST",
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    })
  }

  async getResumes() {
    return this.request("/api/resumes")
  }

  async deleteResume(id: string) {
    return this.request(`/api/resumes/${id}`, {
      method: "DELETE",
    })
  }

  async autoFillApplication(resumeId: string, jobDescription: string) {
    return this.request(`/api/resumes/${resumeId}/auto-fill`, {
      method: "POST",
      body: JSON.stringify({ job_description: jobDescription }),
    })
  }

  // Notifications API
  async getFollowUpReminders() {
    return this.request("/api/notifications/follow-ups")
  }

  async markFollowedUp(applicationId: string) {
    return this.request(`/api/notifications/mark-followed-up/${applicationId}`, {
      method: "POST",
    })
  }

  async scheduleFollowUp(applicationId: string, date: string, notes?: string) {
    return this.request(`/api/notifications/schedule-follow-up/${applicationId}`, {
      method: "POST",
      body: JSON.stringify({
        follow_up_date: date,
        notes,
      }),
    })
  }

  async getNotificationSummary() {
    return this.request("/api/notifications/summary")
  }
}

export const apiClient = new ApiClient()
