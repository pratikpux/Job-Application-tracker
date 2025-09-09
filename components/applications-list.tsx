"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Calendar,
  DollarSign,
  MapPin,
  Building,
  Briefcase,
} from "lucide-react"
import { useApplications } from "@/hooks/use-applications"

export function ApplicationsList() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const { applications: apiApplications, loading, error, createApplication } = useApplications()

  useEffect(() => {
    const handleOpenDialog = () => {
      setIsAddDialogOpen(true)
    }

    window.addEventListener("openNewApplicationDialog", handleOpenDialog)
    return () => window.removeEventListener("openNewApplicationDialog", handleOpenDialog)
  }, [])

  const applications = [
    {
      id: 1,
      company: "TechCorp Inc",
      position: "Senior Software Engineer",
      status: "interview",
      appliedDate: "2024-01-15",
      salary: "$120k - $150k",
      location: "San Francisco, CA",
      jobUrl: "https://techcorp.com/jobs/senior-engineer",
      notes: "Applied through company website. HR reached out for phone screen.",
      contactPerson: "Jane Smith",
      contactEmail: "jane.smith@techcorp.com",
    },
    {
      id: 2,
      company: "StartupXYZ",
      position: "Full Stack Developer",
      status: "applied",
      appliedDate: "2024-01-14",
      salary: "$90k - $120k",
      location: "Remote",
      jobUrl: "https://startupxyz.com/careers",
      notes: "Interesting startup in fintech space.",
      contactPerson: "",
      contactEmail: "",
    },
    {
      id: 3,
      company: "BigTech Co",
      position: "Frontend Engineer",
      status: "offer",
      appliedDate: "2024-01-10",
      salary: "$130k - $160k",
      location: "Seattle, WA",
      jobUrl: "https://bigtech.com/jobs/frontend",
      notes: "Great team culture. Offer received, considering options.",
      contactPerson: "Mike Johnson",
      contactEmail: "mike.j@bigtech.com",
    },
    {
      id: 4,
      company: "InnovateLabs",
      position: "React Developer",
      status: "rejected",
      appliedDate: "2024-01-08",
      salary: "$85k - $110k",
      location: "Austin, TX",
      jobUrl: "https://innovatelabs.com/careers",
      notes: "Feedback: Need more backend experience.",
      contactPerson: "",
      contactEmail: "",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "applied":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "interview":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "offer":
        return "bg-green-100 text-green-800 border-green-200"
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200"
      case "accepted":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const filteredApplications = apiApplications.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.position.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || app.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Job Applications</h2>
          <p className="text-muted-foreground">Manage and track your job applications</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Add Application
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Add New Application</DialogTitle>
              <DialogDescription>Add a new job application to track your progress.</DialogDescription>
            </DialogHeader>
            <AddApplicationForm onClose={() => setIsAddDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by company or position..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="interview">Interview</SelectItem>
                <SelectItem value="offer">Offer</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Applications Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredApplications.map((app) => (
          <Card key={app.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{app.position}</CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    {app.company}
                  </CardDescription>
                </div>
                <Badge className={getStatusColor(app.status)}>{app.status}</Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  Applied: {app.appliedDate}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  {app.location}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground col-span-2">
                  <DollarSign className="w-4 h-4" />
                  {app.salary}
                </div>
              </div>

              {app.notes && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">{app.notes}</p>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>

                {app.jobUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={app.jobUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View Job
                    </a>
                  </Button>
                )}

                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive bg-transparent">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredApplications.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No applications found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || statusFilter !== "all"
                ? "Try adjusting your search or filter criteria."
                : "Get started by adding your first job application."}
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Application
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function AddApplicationForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({
    company: "",
    position: "",
    salary: "",
    location: "",
    jobUrl: "",
    notes: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { createApplication } = useApplications()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.company || !formData.position) {
      alert("Please fill in company name and position title")
      return
    }

    setIsSubmitting(true)

    try {
      await createApplication({
        company_name: formData.company,
        position_title: formData.position,
        salary_range: formData.salary || undefined,
        location: formData.location || undefined,
        job_url: formData.jobUrl || undefined,
        notes: formData.notes || undefined,
        application_date: new Date().toISOString().split("T")[0],
        status: "applied",
      })

      setFormData({
        company: "",
        position: "",
        salary: "",
        location: "",
        jobUrl: "",
        notes: "",
      })
      onClose()
    } catch (error) {
      console.error("Failed to create application:", error)
      alert("Failed to create application. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="company">Company Name</Label>
          <Input
            id="company"
            name="company"
            placeholder="e.g. TechCorp Inc"
            value={formData.company}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="position">Position Title</Label>
          <Input
            id="position"
            name="position"
            placeholder="e.g. Senior Software Engineer"
            value={formData.position}
            onChange={handleInputChange}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="salary">Salary Range</Label>
          <Input
            id="salary"
            name="salary"
            placeholder="e.g. $120k - $150k"
            value={formData.salary}
            onChange={handleInputChange}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            name="location"
            placeholder="e.g. San Francisco, CA"
            value={formData.location}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="jobUrl">Job URL</Label>
        <Input
          id="jobUrl"
          name="jobUrl"
          type="url"
          placeholder="https://company.com/jobs/position"
          value={formData.jobUrl}
          onChange={handleInputChange}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Any additional notes about this application..."
          value={formData.notes}
          onChange={handleInputChange}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={isSubmitting}>
          {isSubmitting ? "Adding..." : "Add Application"}
        </Button>
      </div>
    </form>
  )
}
