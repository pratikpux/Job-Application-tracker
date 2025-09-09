import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from datetime import datetime, timezone

async def setup_database():
    """Initialize MongoDB database with collections and indexes"""
    
    # Connect to MongoDB
    MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    DATABASE_NAME = "job_tracker"
    
    client = AsyncIOMotorClient(MONGODB_URL)
    database = client[DATABASE_NAME]
    
    print(f"Connected to MongoDB: {MONGODB_URL}")
    print(f"Database: {DATABASE_NAME}")
    
    # Create collections
    collections = ["applications", "resumes", "analytics"]
    
    for collection_name in collections:
        try:
            await database.create_collection(collection_name)
            print(f"Created collection: {collection_name}")
        except Exception as e:
            print(f"Collection {collection_name} already exists or error: {e}")
    
    # Create indexes for applications collection
    applications = database.applications
    await applications.create_index("company_name")
    await applications.create_index("status")
    await applications.create_index("application_date")
    await applications.create_index([("company_name", 1), ("position_title", 1)])
    print("Created indexes for applications collection")
    
    # Create indexes for resumes collection
    resumes = database.resumes
    await resumes.create_index("filename")
    await resumes.create_index("upload_date")
    await resumes.create_index("skills")
    print("Created indexes for resumes collection")
    
    # Insert sample data
    sample_applications = [
        {
            "company_name": "TechCorp Inc",
            "position_title": "Senior Software Engineer",
            "job_description": "Looking for a senior software engineer with Python and React experience",
            "application_date": datetime.now(timezone.utc),
            "status": "applied",
            "salary_range": "$120k - $150k",
            "location": "San Francisco, CA",
            "job_url": "https://techcorp.com/jobs/senior-engineer",
            "notes": "Applied through company website",
            "contact_person": "Jane Smith",
            "contact_email": "jane.smith@techcorp.com"
        },
        {
            "company_name": "StartupXYZ",
            "position_title": "Full Stack Developer",
            "job_description": "Full stack developer role with FastAPI and React",
            "application_date": datetime.now(timezone.utc),
            "status": "interview",
            "salary_range": "$90k - $120k",
            "location": "Remote",
            "job_url": "https://startupxyz.com/careers",
            "notes": "Phone interview scheduled for next week"
        }
    ]
    
    try:
        result = await applications.insert_many(sample_applications)
        print(f"Inserted {len(result.inserted_ids)} sample applications")
    except Exception as e:
        print(f"Error inserting sample data: {e}")
    
    print("Database setup completed successfully!")
    
    # Close connection
    client.close()

if __name__ == "__main__":
    asyncio.run(setup_database())
