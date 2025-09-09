from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone
import os
from dotenv import load_dotenv
import uvicorn

# Load environment variables
load_dotenv()

app = FastAPI(
    title="Job Application Tracker API",
    description="A comprehensive job application tracking system with resume parsing",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://your-frontend-domain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = "job_tracker"

client = AsyncIOMotorClient(MONGODB_URL)
database = client[DATABASE_NAME]

# Collections
applications_collection = database.applications
resumes_collection = database.resumes
analytics_collection = database.analytics

# Pydantic models
class JobApplication(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    company_name: str
    position_title: str
    job_description: Optional[str] = None
    application_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "applied"  # applied, interview, rejected, offer, accepted
    salary_range: Optional[str] = None
    location: Optional[str] = None
    job_url: Optional[str] = None
    notes: Optional[str] = None
    contact_person: Optional[str] = None
    contact_email: Optional[str] = None
    follow_up_date: Optional[datetime] = None
    resume_used: Optional[str] = None

class ResumeData(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    filename: str
    upload_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    parsed_data: dict
    skills: List[str] = []
    experience: List[dict] = []
    education: List[dict] = []
    contact_info: dict = {}

class ApplicationUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None
    follow_up_date: Optional[datetime] = None
    salary_range: Optional[str] = None

# Dependency to get database
async def get_database():
    return database

from .api.applications import router as applications_router
from .api.resumes import router as resumes_router
from .api.analytics import router as analytics_router
from .api.search import router as search_router

@app.on_event("startup")
async def startup_event():
    """Initialize database indexes"""
    await applications_collection.create_index("company_name")
    await applications_collection.create_index("status")
    await applications_collection.create_index("application_date")
    await resumes_collection.create_index("filename")

@app.get("/")
async def root():
    return {"message": "Job Application Tracker API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    try:
        # Test database connection
        await database.command("ping")
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}

app.include_router(applications_router)
app.include_router(resumes_router)
app.include_router(analytics_router)
app.include_router(search_router)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
