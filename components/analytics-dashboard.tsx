"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, Target, Clock, Award } from "lucide-react"

export function AnalyticsDashboard() {
  // Mock data - in real app, this would come from API
  const monthlyData = [
    { month: "Jan", applications: 8, interviews: 2, offers: 1 },
    { month: "Feb", applications: 12, interviews: 4, offers: 2 },
    { month: "Mar", applications: 15, interviews: 6, offers: 1 },
    { month: "Apr", applications: 10, interviews: 3, offers: 0 },
    { month: "May", applications: 18, interviews: 8, offers: 3 },
    { month: "Jun", applications: 14, interviews: 5, offers: 2 },
  ]

  const statusData = [
    { name: "Applied", value: 45, color: "#3b82f6" },
    { name: "Interview", value: 18, color: "#f59e0b" },
    { name: "Offer", value: 8, color: "#10b981" },
    { name: "Rejected", value: 25, color: "#ef4444" },
    { name: "Accepted", value: 4, color: "#8b5cf6" },
  ]

  const companyData = [
    { company: "TechCorp", applications: 5, success_rate: 60 },
    { company: "StartupXYZ", applications: 3, success_rate: 33 },
    { company: "BigTech Co", applications: 4, success_rate: 75 },
    { company: "InnovateLabs", applications: 2, success_rate: 0 },
    { company: "DevCorp", applications: 3, success_rate: 67 },
  ]

  const responseTimeData = [
    { status: "Applied", avg_days: 0 },
    { status: "Interview", avg_days: 12 },
    { status: "Offer", avg_days: 28 },
    { status: "Rejected", avg_days: 15 },
  ]

  const metrics = {
    totalApplications: 100,
    responseRate: 68,
    successRate: 12,
    avgResponseTime: 14,
    monthlyGrowth: 15,
    interviewConversion: 35,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Analytics Dashboard</h2>
        <p className="text-muted-foreground">Track your job search performance and identify trends</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{metrics.responseRate}%</div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-green-600 bg-green-100">
                +5% from last month
              </Badge>
            </div>
            <Progress value={metrics.responseRate} className="mt-3" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2">{metrics.successRate}%</div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-green-600 bg-green-100">
                +2% from last month
              </Badge>
            </div>
            <Progress value={metrics.successRate} className="mt-3" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-3">{metrics.avgResponseTime} days</div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-red-600 bg-red-100">
                +1 day from last month
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interview Rate</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-4">{metrics.interviewConversion}%</div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-green-600 bg-green-100">
                +8% from last month
              </Badge>
            </div>
            <Progress value={metrics.interviewConversion} className="mt-3" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="trends" className="space-y-6">
        <TabsList>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="status">Status Breakdown</TabsTrigger>
          <TabsTrigger value="companies">Company Analysis</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Application Trends</CardTitle>
              <CardDescription>Track your application volume and success over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="applications"
                    stroke="var(--color-primary)"
                    strokeWidth={2}
                    name="Applications"
                  />
                  <Line
                    type="monotone"
                    dataKey="interviews"
                    stroke="var(--color-chart-2)"
                    strokeWidth={2}
                    name="Interviews"
                  />
                  <Line type="monotone" dataKey="offers" stroke="var(--color-chart-1)" strokeWidth={2} name="Offers" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="status" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Application Status Distribution</CardTitle>
                <CardDescription>Current status of all your applications</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status Summary</CardTitle>
                <CardDescription>Detailed breakdown of application statuses</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {statusData.map((status, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: status.color }} />
                      <span className="font-medium">{status.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{status.value}</div>
                      <div className="text-sm text-muted-foreground">
                        {((status.value / statusData.reduce((sum, s) => sum + s.value, 0)) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="companies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Company Performance</CardTitle>
              <CardDescription>Success rates and application volume by company</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={companyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="company" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="applications" fill="var(--color-primary)" name="Applications" />
                  <Bar dataKey="success_rate" fill="var(--color-chart-2)" name="Success Rate %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Response Time Analysis</CardTitle>
                <CardDescription>Average days to hear back by application status</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={responseTimeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="avg_days" fill="var(--color-chart-3)" name="Average Days" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Insights</CardTitle>
                <CardDescription>Key insights to improve your job search</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-green-800">Strong Performance</span>
                  </div>
                  <p className="text-sm text-green-700">
                    Your response rate is 15% above average. Keep up the great work!
                  </p>
                </div>

                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-yellow-600" />
                    <span className="font-medium text-yellow-800">Opportunity</span>
                  </div>
                  <p className="text-sm text-yellow-700">
                    Consider following up on applications after 10 days to improve response rates.
                  </p>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-blue-800">Recommendation</span>
                  </div>
                  <p className="text-sm text-blue-700">
                    Focus on companies with higher success rates like BigTech Co (75% success rate).
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
