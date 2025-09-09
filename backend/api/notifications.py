from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone, timedelta
from bson import ObjectId
from ..main import applications_collection
import asyncio

router = APIRouter(prefix="/api/notifications", tags=["notifications"])

@router.get("/follow-ups", response_model=dict)
async def get_follow_up_reminders():
    """Get applications that need follow-up"""
    try:
        today = datetime.now(timezone.utc).date()
        
        # Applications with follow-up dates that are due
        overdue_query = {
            "follow_up_date": {"$lte": datetime.combine(today, datetime.min.time())},
            "status": {"$nin": ["rejected", "accepted"]}
        }
        
        # Applications without recent updates (7+ days old)
        week_ago = datetime.now(timezone.utc) - timedelta(days=7)
        stale_query = {
            "application_date": {"$lte": week_ago},
            "status": "applied",
            "$or": [
                {"updated_at": {"$exists": False}},
                {"updated_at": {"$lte": week_ago}}
            ]
        }
        
        overdue_apps = []
        async for app in applications_collection.find(overdue_query):
            app["id"] = str(app["_id"])
            del app["_id"]
            app["reminder_type"] = "follow_up_due"
            overdue_apps.append(app)
        
        stale_apps = []
        async for app in applications_collection.find(stale_query):
            app["id"] = str(app["_id"])
            del app["_id"]
            app["reminder_type"] = "no_recent_update"
            stale_apps.append(app)
        
        return {
            "overdue_follow_ups": overdue_apps,
            "stale_applications": stale_apps,
            "total_reminders": len(overdue_apps) + len(stale_apps),
            "generated_at": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting follow-up reminders: {str(e)}")

@router.post("/mark-followed-up/{application_id}", response_model=dict)
async def mark_application_followed_up(application_id: str):
    """Mark an application as followed up"""
    try:
        if not ObjectId.is_valid(application_id):
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        # Update the application with follow-up timestamp
        result = await applications_collection.update_one(
            {"_id": ObjectId(application_id)},
            {
                "$set": {
                    "last_follow_up": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc)
                },
                "$unset": {"follow_up_date": ""}  # Remove the follow-up date
            }
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return {
            "message": "Application marked as followed up",
            "followed_up_at": datetime.now(timezone.utc).isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error marking follow-up: {str(e)}")

@router.post("/schedule-follow-up/{application_id}", response_model=dict)
async def schedule_follow_up(
    application_id: str,
    follow_up_date: str,
    notes: Optional[str] = None
):
    """Schedule a follow-up for an application"""
    try:
        if not ObjectId.is_valid(application_id):
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        # Parse the follow-up date
        try:
            follow_up_datetime = datetime.fromisoformat(follow_up_date)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid date format. Use ISO format (YYYY-MM-DD)")
        
        # Update the application
        update_data = {
            "follow_up_date": follow_up_datetime,
            "updated_at": datetime.now(timezone.utc)
        }
        
        if notes:
            update_data["follow_up_notes"] = notes
        
        result = await applications_collection.update_one(
            {"_id": ObjectId(application_id)},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return {
            "message": "Follow-up scheduled successfully",
            "follow_up_date": follow_up_datetime.isoformat(),
            "notes": notes
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error scheduling follow-up: {str(e)}")

@router.get("/summary", response_model=dict)
async def get_notification_summary():
    """Get a summary of all pending notifications"""
    try:
        today = datetime.now(timezone.utc)
        
        # Count overdue follow-ups
        overdue_count = await applications_collection.count_documents({
            "follow_up_date": {"$lte": today},
            "status": {"$nin": ["rejected", "accepted"]}
        })
        
        # Count applications without updates in 7 days
        week_ago = today - timedelta(days=7)
        stale_count = await applications_collection.count_documents({
            "application_date": {"$lte": week_ago},
            "status": "applied",
            "$or": [
                {"updated_at": {"$exists": False}},
                {"updated_at": {"$lte": week_ago}}
            ]
        })
        
        # Count interviews this week
        week_from_now = today + timedelta(days=7)
        upcoming_interviews = await applications_collection.count_documents({
            "status": "interview",
            "follow_up_date": {
                "$gte": today,
                "$lte": week_from_now
            }
        })
        
        return {
            "overdue_follow_ups": overdue_count,
            "stale_applications": stale_count,
            "upcoming_interviews": upcoming_interviews,
            "total_notifications": overdue_count + stale_count,
            "generated_at": today.isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating notification summary: {str(e)}")
