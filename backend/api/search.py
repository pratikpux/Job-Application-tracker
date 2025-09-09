from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from bson import ObjectId
from ..main import applications_collection, resumes_collection

router = APIRouter(prefix="/api/search", tags=["search"])

@router.get("/applications", response_model=dict)
async def search_applications(
    q: Optional[str] = Query(None, description="Search query"),
    company: Optional[str] = Query(None, description="Company name filter"),
    position: Optional[str] = Query(None, description="Position title filter"),
    status: Optional[str] = Query(None, description="Status filter"),
    location: Optional[str] = Query(None, description="Location filter"),
    salary_min: Optional[int] = Query(None, description="Minimum salary"),
    salary_max: Optional[int] = Query(None, description="Maximum salary"),
    date_from: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    date_to: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    limit: int = Query(20, description="Number of results"),
    skip: int = Query(0, description="Number of results to skip"),
    sort_by: str = Query("application_date", description="Sort field"),
    sort_order: str = Query("desc", description="Sort order (asc/desc)")
):
    """Advanced search for job applications"""
    try:
        # Build search query
        search_query = {}
        
        # Text search
        if q:
            search_query["$or"] = [
                {"company_name": {"$regex": q, "$options": "i"}},
                {"position_title": {"$regex": q, "$options": "i"}},
                {"job_description": {"$regex": q, "$options": "i"}},
                {"notes": {"$regex": q, "$options": "i"}}
            ]
        
        # Filters
        if company:
            search_query["company_name"] = {"$regex": company, "$options": "i"}
        
        if position:
            search_query["position_title"] = {"$regex": position, "$options": "i"}
        
        if status:
            search_query["status"] = status
        
        if location:
            search_query["location"] = {"$regex": location, "$options": "i"}
        
        # Date range filter
        if date_from or date_to:
            date_filter = {}
            if date_from:
                date_filter["$gte"] = datetime.fromisoformat(date_from)
            if date_to:
                date_filter["$lte"] = datetime.fromisoformat(date_to)
            search_query["application_date"] = date_filter
        
        # Salary range filter (basic text matching)
        if salary_min or salary_max:
            salary_conditions = []
            if salary_min:
                salary_conditions.append({"salary_range": {"$regex": f"{salary_min}", "$options": "i"}})
            if salary_max:
                salary_conditions.append({"salary_range": {"$regex": f"{salary_max}", "$options": "i"}})
            
            if salary_conditions:
                if "$and" not in search_query:
                    search_query["$and"] = []
                search_query["$and"].extend(salary_conditions)
        
        # Sort configuration
        sort_direction = -1 if sort_order.lower() == "desc" else 1
        
        # Execute search
        cursor = applications_collection.find(search_query).sort(sort_by, sort_direction).skip(skip).limit(limit)
        
        applications = []
        async for app in cursor:
            app["id"] = str(app["_id"])
            del app["_id"]
            applications.append(app)
        
        # Get total count for pagination
        total_count = await applications_collection.count_documents(search_query)
        
        return {
            "applications": applications,
            "pagination": {
                "total": total_count,
                "limit": limit,
                "skip": skip,
                "has_more": skip + limit < total_count
            },
            "search_params": {
                "query": q,
                "filters": {
                    "company": company,
                    "position": position,
                    "status": status,
                    "location": location,
                    "salary_range": f"{salary_min or 0}-{salary_max or 'unlimited'}",
                    "date_range": f"{date_from or 'start'} to {date_to or 'end'}"
                }
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching applications: {str(e)}")

@router.get("/suggestions", response_model=dict)
async def get_search_suggestions(
    field: str = Query(..., description="Field to get suggestions for"),
    q: Optional[str] = Query(None, description="Partial query for autocomplete")
):
    """Get search suggestions for autocomplete"""
    try:
        suggestions = []
        
        if field == "company":
            pipeline = [
                {"$group": {"_id": "$company_name"}},
                {"$sort": {"_id": 1}},
                {"$limit": 20}
            ]
            
            if q:
                pipeline.insert(0, {"$match": {"company_name": {"$regex": q, "$options": "i"}}})
            
            async for suggestion in applications_collection.aggregate(pipeline):
                if suggestion["_id"]:
                    suggestions.append(suggestion["_id"])
        
        elif field == "position":
            pipeline = [
                {"$group": {"_id": "$position_title"}},
                {"$sort": {"_id": 1}},
                {"$limit": 20}
            ]
            
            if q:
                pipeline.insert(0, {"$match": {"position_title": {"$regex": q, "$options": "i"}}})
            
            async for suggestion in applications_collection.aggregate(pipeline):
                if suggestion["_id"]:
                    suggestions.append(suggestion["_id"])
        
        elif field == "location":
            pipeline = [
                {"$group": {"_id": "$location"}},
                {"$sort": {"_id": 1}},
                {"$limit": 20}
            ]
            
            if q:
                pipeline.insert(0, {"$match": {"location": {"$regex": q, "$options": "i"}}})
            
            async for suggestion in applications_collection.aggregate(pipeline):
                if suggestion["_id"]:
                    suggestions.append(suggestion["_id"])
        
        elif field == "status":
            suggestions = ["applied", "interview", "rejected", "offer", "accepted"]
            if q:
                suggestions = [s for s in suggestions if q.lower() in s.lower()]
        
        return {
            "field": field,
            "query": q,
            "suggestions": suggestions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting suggestions: {str(e)}")

@router.post("/bulk-update", response_model=dict)
async def bulk_update_applications(
    application_ids: List[str],
    update_data: dict
):
    """Bulk update multiple applications"""
    try:
        # Validate ObjectIds
        object_ids = []
        for app_id in application_ids:
            if not ObjectId.is_valid(app_id):
                raise HTTPException(status_code=400, detail=f"Invalid application ID: {app_id}")
            object_ids.append(ObjectId(app_id))
        
        # Add update timestamp
        update_data["updated_at"] = datetime.now(timezone.utc)
        
        # Perform bulk update
        result = await applications_collection.update_many(
            {"_id": {"$in": object_ids}},
            {"$set": update_data}
        )
        
        return {
            "updated_count": result.modified_count,
            "matched_count": result.matched_count,
            "message": f"Successfully updated {result.modified_count} applications"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error performing bulk update: {str(e)}")

@router.delete("/bulk-delete", response_model=dict)
async def bulk_delete_applications(application_ids: List[str]):
    """Bulk delete multiple applications"""
    try:
        # Validate ObjectIds
        object_ids = []
        for app_id in application_ids:
            if not ObjectId.is_valid(app_id):
                raise HTTPException(status_code=400, detail=f"Invalid application ID: {app_id}")
            object_ids.append(ObjectId(app_id))
        
        # Perform bulk delete
        result = await applications_collection.delete_many(
            {"_id": {"$in": object_ids}}
        )
        
        return {
            "deleted_count": result.deleted_count,
            "message": f"Successfully deleted {result.deleted_count} applications"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error performing bulk delete: {str(e)}")

@router.get("/export", response_model=dict)
async def export_applications(
    format: str = Query("json", description="Export format (json/csv)"),
    status: Optional[str] = Query(None, description="Filter by status"),
    date_from: Optional[str] = Query(None, description="Start date"),
    date_to: Optional[str] = Query(None, description="End date")
):
    """Export applications data"""
    try:
        # Build query
        query = {}
        
        if status:
            query["status"] = status
        
        if date_from or date_to:
            date_filter = {}
            if date_from:
                date_filter["$gte"] = datetime.fromisoformat(date_from)
            if date_to:
                date_filter["$lte"] = datetime.fromisoformat(date_to)
            query["application_date"] = date_filter
        
        # Fetch applications
        applications = []
        async for app in applications_collection.find(query).sort("application_date", -1):
            app["id"] = str(app["_id"])
            del app["_id"]
            # Convert datetime objects to strings for JSON serialization
            if isinstance(app.get("application_date"), datetime):
                app["application_date"] = app["application_date"].isoformat()
            if isinstance(app.get("updated_at"), datetime):
                app["updated_at"] = app["updated_at"].isoformat()
            if isinstance(app.get("follow_up_date"), datetime):
                app["follow_up_date"] = app["follow_up_date"].isoformat()
            applications.append(app)
        
        return {
            "format": format,
            "total_records": len(applications),
            "data": applications,
            "exported_at": datetime.now(timezone.utc).isoformat(),
            "filters_applied": {
                "status": status,
                "date_from": date_from,
                "date_to": date_to
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error exporting applications: {str(e)}")
