from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
from datetime import datetime, timezone
from bson import ObjectId
from ..main import applications_collection, JobApplication, ApplicationUpdate

router = APIRouter(prefix="/api/applications", tags=["applications"])

@router.post("/", response_model=dict)
async def create_application(application: JobApplication):
    """Create a new job application"""
    try:
        application_dict = application.dict(exclude={"id"})
        application_dict["application_date"] = datetime.now(timezone.utc)
        
        result = await applications_collection.insert_one(application_dict)
        
        return {
            "id": str(result.inserted_id),
            "message": "Application created successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating application: {str(e)}")

@router.get("/", response_model=List[dict])
async def get_applications(
    status: Optional[str] = Query(None, description="Filter by status"),
    company: Optional[str] = Query(None, description="Filter by company name"),
    limit: int = Query(50, description="Number of applications to return"),
    skip: int = Query(0, description="Number of applications to skip")
):
    """Get all job applications with optional filtering"""
    try:
        query = {}
        
        if status:
            query["status"] = status
        if company:
            query["company_name"] = {"$regex": company, "$options": "i"}
        
        cursor = applications_collection.find(query).skip(skip).limit(limit).sort("application_date", -1)
        applications = []
        
        async for app in cursor:
            app["id"] = str(app["_id"])
            del app["_id"]
            applications.append(app)
        
        return applications
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching applications: {str(e)}")

@router.get("/{application_id}", response_model=dict)
async def get_application(application_id: str):
    """Get a specific job application by ID"""
    try:
        if not ObjectId.is_valid(application_id):
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        application = await applications_collection.find_one({"_id": ObjectId(application_id)})
        
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        application["id"] = str(application["_id"])
        del application["_id"]
        
        return application
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching application: {str(e)}")

@router.put("/{application_id}", response_model=dict)
async def update_application(application_id: str, update_data: ApplicationUpdate):
    """Update a job application"""
    try:
        if not ObjectId.is_valid(application_id):
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
        update_dict["updated_at"] = datetime.now(timezone.utc)
        
        result = await applications_collection.update_one(
            {"_id": ObjectId(application_id)},
            {"$set": update_dict}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return {"message": "Application updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating application: {str(e)}")

@router.delete("/{application_id}", response_model=dict)
async def delete_application(application_id: str):
    """Delete a job application"""
    try:
        if not ObjectId.is_valid(application_id):
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        result = await applications_collection.delete_one({"_id": ObjectId(application_id)})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return {"message": "Application deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting application: {str(e)}")

@router.get("/stats/summary", response_model=dict)
async def get_application_stats():
    """Get application statistics summary"""
    try:
        pipeline = [
            {
                "$group": {
                    "_id": "$status",
                    "count": {"$sum": 1}
                }
            }
        ]
        
        stats = {}
        async for stat in applications_collection.aggregate(pipeline):
            stats[stat["_id"]] = stat["count"]
        
        total_applications = await applications_collection.count_documents({})
        
        return {
            "total_applications": total_applications,
            "status_breakdown": stats,
            "generated_at": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating stats: {str(e)}")
