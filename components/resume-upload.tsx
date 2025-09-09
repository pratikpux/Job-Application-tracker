"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Upload,
  FileText,
  Download,
  Trash2,
  Eye,
  CheckCircle,
  User,
  Mail,
  Phone,
  Linkedin,
  Briefcase,
  GraduationCap,
} from "lucide-react"

export function ResumeUpload() {
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  // Mock data - in real app, this would come from API
  const resumes = [
    {
      id: 1,
      filename: "john_doe_resume_2024.pdf",
      uploadDate: "2024-01-15",
      parsed: true,
      qualityScore: 85,
      contactInfo: {
        name: "John Doe",
        email: "john.doe@email.com",
        phone: "(555) 123-4567",
        linkedin: "linkedin.com/in/johndoe",
      },
      skills: ["Python", "React", "Node.js", "PostgreSQL", "AWS", "Docker"],
      experience: [
        {
          title: "Senior Software Engineer",
          company: "TechCorp Inc",
          duration: "2020-2023",
        },
        {
          title: "Software Developer",
          company: "StartupXYZ",
          duration: "2018-2020",
        },
      ],
      education: [
        {
          degree: "Bachelor of Science in Computer Science",
          institution: "University of Technology",
          year: "2018",
        },
      ],
    },
  ]

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }, [])

  const handleFileUpload = (file: File) => {
    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file")
      return
    }

    setIsUploading(true)
    setUploadProgress(0)

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsUploading(false)
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  const getQualityColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getQualityLabel = (score: number) => {
    if (score >= 80) return "Excellent"
    if (score >= 60) return "Good"
    return "Needs Improvement"
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Resume Management</h2>
        <p className="text-muted-foreground">Upload and manage your resumes with AI-powered parsing</p>
      </div>

      <Tabs defaultValue="upload" className="space-y-6">
        <TabsList>
          <TabsTrigger value="upload">Upload Resume</TabsTrigger>
          <TabsTrigger value="library">Resume Library</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          {/* Upload Area */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload New Resume
              </CardTitle>
              <CardDescription>Upload your resume in PDF format for AI-powered parsing and analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                {isUploading ? (
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                      <Upload className="w-6 h-6 text-primary animate-pulse" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Uploading and parsing resume...</p>
                      <Progress value={uploadProgress} className="w-full max-w-xs mx-auto" />
                      <p className="text-xs text-muted-foreground">{uploadProgress}% complete</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                      <Upload className="w-6 h-6 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Drop your resume here, or click to browse</p>
                      <p className="text-xs text-muted-foreground">Supports PDF files up to 10MB</p>
                    </div>
                    <Button variant="outline" onClick={() => document.getElementById("file-input")?.click()}>
                      Choose File
                    </Button>
                    <input
                      id="file-input"
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Parsing Features */}
          <Card>
            <CardHeader>
              <CardTitle>AI-Powered Resume Analysis</CardTitle>
              <CardDescription>
                Our advanced NLP system extracts and analyzes key information from your resume
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                  <User className="w-8 h-8 text-blue-600" />
                  <div>
                    <h4 className="font-medium text-sm">Contact Info</h4>
                    <p className="text-xs text-muted-foreground">Name, email, phone</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                  <Briefcase className="w-8 h-8 text-green-600" />
                  <div>
                    <h4 className="font-medium text-sm">Experience</h4>
                    <p className="text-xs text-muted-foreground">Jobs, skills, achievements</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
                  <GraduationCap className="w-8 h-8 text-purple-600" />
                  <div>
                    <h4 className="font-medium text-sm">Education</h4>
                    <p className="text-xs text-muted-foreground">Degrees, institutions</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg">
                  <CheckCircle className="w-8 h-8 text-orange-600" />
                  <div>
                    <h4 className="font-medium text-sm">Quality Score</h4>
                    <p className="text-xs text-muted-foreground">Completeness analysis</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="library" className="space-y-6">
          {/* Resume Library */}
          <div className="grid grid-cols-1 gap-6">
            {resumes.map((resume) => (
              <Card key={resume.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        {resume.filename}
                      </CardTitle>
                      <CardDescription>Uploaded on {resume.uploadDate}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={resume.parsed ? "default" : "secondary"}>
                        {resume.parsed ? "Parsed" : "Processing"}
                      </Badge>
                      <div className={`text-sm font-medium ${getQualityColor(resume.qualityScore)}`}>
                        {resume.qualityScore}% - {getQualityLabel(resume.qualityScore)}
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Contact Information */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Contact Information
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span>{resume.contactInfo.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span>{resume.contactInfo.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{resume.contactInfo.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Linkedin className="w-4 h-4 text-muted-foreground" />
                        <span className="truncate">{resume.contactInfo.linkedin}</span>
                      </div>
                    </div>
                  </div>

                  {/* Skills */}
                  <div>
                    <h4 className="font-medium mb-3">Skills ({resume.skills.length})</h4>
                    <div className="flex flex-wrap gap-2">
                      {resume.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Experience */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      Experience ({resume.experience.length} positions)
                    </h4>
                    <div className="space-y-2">
                      {resume.experience.map((exp, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div>
                            <p className="font-medium text-sm">{exp.title}</p>
                            <p className="text-xs text-muted-foreground">{exp.company}</p>
                          </div>
                          <Badge variant="outline">{exp.duration}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-border">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive bg-transparent"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
