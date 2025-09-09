// MongoDB initialization script for Docker
const db = db.getSiblingDB("jobtracker")

// Create collections
db.createCollection("applications")
db.createCollection("resumes")
db.createCollection("users")
db.createCollection("analytics")

// Create indexes for better performance
db.applications.createIndex({ user_id: 1 })
db.applications.createIndex({ company_name: 1 })
db.applications.createIndex({ status: 1 })
db.applications.createIndex({ application_date: -1 })
db.applications.createIndex({ user_id: 1, status: 1 })

db.resumes.createIndex({ user_id: 1 })
db.resumes.createIndex({ created_at: -1 })
db.resumes.createIndex({ quality_score: -1 })

db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ created_at: -1 })

// Insert sample data for development
db.applications.insertMany([
  {
    user_id: "sample_user_1",
    company_name: "Tech Corp",
    position_title: "Software Engineer",
    status: "applied",
    application_date: new Date(),
    salary_range: { min: 80000, max: 120000 },
    location: "San Francisco, CA",
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    user_id: "sample_user_1",
    company_name: "StartupXYZ",
    position_title: "Full Stack Developer",
    status: "interview",
    application_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    salary_range: { min: 70000, max: 100000 },
    location: "Remote",
    created_at: new Date(),
    updated_at: new Date(),
  },
])

print("Database initialized successfully with indexes and sample data!")
