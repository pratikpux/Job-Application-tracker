"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Search, Plus, Upload, BarChart3, Users, TrendingUp } from "lucide-react"
import { DashboardOverview } from "@/components/dashboard-overview"
import { ApplicationsList } from "@/components/applications-list"
import { ResumeUpload } from "@/components/resume-upload"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"

export default function JobTrackerDashboard() {
  const [activeTab, setActiveTab] = useState("overview")

  const handleNewApplication = () => {
    setActiveTab("applications")
    // We'll trigger the dialog through a custom event that the ApplicationsList component will listen to
    window.dispatchEvent(new CustomEvent("openNewApplicationDialog"))
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-primary-foreground" />
                </div>
                <h1 className="text-xl font-bold text-foreground">JobTracker Pro</h1>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input placeholder="Search applications..." className="pl-10 w-64" />
              </div>
              <Button className="bg-primary hover:bg-primary/90" onClick={handleNewApplication}>
                <Plus className="w-4 h-4 mr-2" />
                New Application
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Applications
            </TabsTrigger>
            <TabsTrigger value="resumes" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Resumes
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <DashboardOverview />
          </TabsContent>

          <TabsContent value="applications" className="space-y-6">
            <ApplicationsList />
          </TabsContent>

          <TabsContent value="resumes" className="space-y-6">
            <ResumeUpload />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsDashboard />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
