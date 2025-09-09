from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone, timedelta
from bson import ObjectId
from ..main import applications_collection, resumes_collection
import calendar

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

@router.get("/dashboard", response_model=dict)
async def get_dashboard_analytics():
    """Get comprehensive dashboard analytics"""
    try:
        # Basic counts
        total_applications = await applications_collection.count_documents({})
        total_resumes = await resumes_collection.count_documents({})
        
        # Status breakdown
        status_pipeline = [
            {"$group": {"_id": "$status", "count": {"$sum": 1}}}
        ]
        status_stats = {}
        async for stat in applications_collection.aggregate(status_pipeline):
            status_stats[stat["_id"]] = stat["count"]
        
        # Applications by month (last 12 months)
        twelve_months_ago = datetime.now(timezone.utc) - timedelta(days=365)
        monthly_pipeline = [
            {"$match": {"application_date": {"$gte": twelve_months_ago}}},
            {
                "$group": {
                    "_id": {
                        "year": {"$year": "$application_date"},
                        "month": {"$month": "$application_date"}
                    },
                    "count": {"$sum": 1}
                }
            },
            {"$sort": {"_id.year": 1, "_id.month": 1}}
        ]
        
        monthly_stats = []
        async for stat in applications_collection.aggregate(monthly_pipeline):
            month_name = calendar.month_name[stat["_id"]["month"]]
            monthly_stats.append({
                "month": f"{month_name} {stat['_id']['year']}",
                "applications": stat["count"]
            })
        
        # Top companies
        company_pipeline = [
            {"$group": {"_id": "$company_name", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 10}
        ]
        
        top_companies = []
        async for company in applications_collection.aggregate(company_pipeline):
            top_companies.append({
                "company": company["_id"],
                "applications": company["count"]
            })
        
        # Response rate calculation
        total_responses = await applications_collection.count_documents({
            "status": {"$in": ["interview", "offer", "accepted"]}
        })
        response_rate = (total_responses / total_applications * 100) if total_applications > 0 else 0
        
        # Success rate (offers/total)
        total_offers = await applications_collection.count_documents({
            "status": {"$in": ["offer", "accepted"]}
        })
        success_rate = (total_offers / total_applications * 100) if total_applications > 0 else 0
        
        return {
            "summary": {
                "total_applications": total_applications,
                "total_resumes": total_resumes,
                "response_rate": round(response_rate, 2),
                "success_rate": round(success_rate, 2)
            },
            "status_breakdown": status_stats,
            "monthly_applications": monthly_stats,
            "top_companies": top_companies,
            "generated_at": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating analytics: {str(e)}")

@router.get("/trends", response_model=dict)
async def get_application_trends(
    days: int = Query(30, description="Number of days to analyze")
):
    """Get application trends over specified period"""
    try:
        start_date = datetime.now(timezone.utc) - timedelta(days=days)
        
        # Daily application counts
        daily_pipeline = [
            {"$match": {"application_date": {"$gte": start_date}}},
            {
                "$group": {
                    "_id": {
                        "$dateToString": {
                            "format": "%Y-%m-%d",
                            "date": "$application_date"
                        }
                    },
                    "count": {"$sum": 1}
                }
            },
            {"$sort": {"_id": 1}}
        ]
        
        daily_trends = []
        async for trend in applications_collection.aggregate(daily_pipeline):
            daily_trends.append({
                "date": trend["_id"],
                "applications": trend["count"]
            })
        
        # Status trends
        status_trend_pipeline = [
            {"$match": {"application_date": {"$gte": start_date}}},
            {
                "$group": {
                    "_id": {
                        "date": {
                            "$dateToString": {
                                "format": "%Y-%m-%d",
                                "date": "$application_date"
                            }
                        },
                        "status": "$status"
                    },
                    "count": {"$sum": 1}
                }
            },
            {"$sort": {"_id.date": 1}}
        ]
        
        status_trends = {}
        async for trend in applications_collection.aggregate(status_trend_pipeline):
            date = trend["_id"]["date"]
            status = trend["_id"]["status"]
            
            if date not in status_trends:
                status_trends[date] = {}
            status_trends[date][status] = trend["count"]
        
        return {
            "period_days": days,
            "daily_applications": daily_trends,
            "status_trends": status_trends,
            "analysis_date": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating trends: {str(e)}")

@router.get("/performance", response_model=dict)
async def get_performance_metrics():
    """Get detailed performance metrics"""
    try:
        # Average time between application and response
        pipeline = [
            {
                "$match": {
                    "status": {"$in": ["interview", "offer", "rejected"]},
                    "updated_at": {"$exists": True}
                }
            },
            {
                "$project": {
                    "response_time_days": {
                        "$divide": [
                            {"$subtract": ["$updated_at", "$application_date"]},
                            1000 * 60 * 60 * 24  # Convert to days
                        ]
                    },
                    "status": 1
                }
            },
            {
                "$group": {
                    "_id": "$status",
                    "avg_response_time": {"$avg": "$response_time_days"},
                    "count": {"$sum": 1}
                }
            }
        ]
        
        response_times = {}
        async for metric in applications_collection.aggregate(pipeline):
            response_times[metric["_id"]] = {
                "avg_days": round(metric["avg_response_time"], 1),
                "count": metric["count"]
            }
        
        # Application success by company size (if available)
        company_success_pipeline = [
            {
                "$group": {
                    "_id": "$company_name",
                    "total": {"$sum": 1},
                    "successful": {
                        "$sum": {
                            "$cond": [
                                {"$in": ["$status", ["offer", "accepted"]]},
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                "$project": {
                    "company": "$_id",
                    "total_applications": "$total",
                    "successful_applications": "$successful",
                    "success_rate": {
                        "$multiply": [
                            {"$divide": ["$successful", "$total"]},
                            100
                        ]
                    }
                }
            },
            {"$sort": {"success_rate": -1}},
            {"$limit": 10}
        ]
        
        company_performance = []
        async for perf in applications_collection.aggregate(company_success_pipeline):
            company_performance.append({
                "company": perf["company"],
                "total_applications": perf["total_applications"],
                "successful_applications": perf["successful_applications"],
                "success_rate": round(perf["success_rate"], 2)
            })
        
        return {
            "response_times": response_times,
            "top_performing_companies": company_performance,
            "generated_at": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating performance metrics: {str(e)}")

@router.get("/salary-insights", response_model=dict)
async def get_salary_insights():
    """Get salary range insights from applications"""
    try:
        # Extract salary data
        salary_pipeline = [
            {"$match": {"salary_range": {"$exists": True, "$ne": None, "$ne": ""}}},
            {
                "$project": {
                    "company_name": 1,
                    "position_title": 1,
                    "salary_range": 1,
                    "status": 1,
                    "location": 1
                }
            }
        ]
        
        salary_data = []
        async for app in applications_collection.aggregate(salary_pipeline):
            salary_data.append({
                "company": app["company_name"],
                "position": app["position_title"],
                "salary_range": app["salary_range"],
                "status": app["status"],
                "location": app.get("location", "N/A")
            })
        
        # Group by location
        location_salaries = {}
        for app in salary_data:
            location = app["location"]
            if location not in location_salaries:
                location_salaries[location] = []
            location_salaries[location].append(app["salary_range"])
        
        return {
            "total_salary_entries": len(salary_data),
            "salary_by_location": location_salaries,
            "salary_by_status": {
                status: [app["salary_range"] for app in salary_data if app["status"] == status]
                for status in set(app["status"] for app in salary_data)
            },
            "generated_at": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating salary insights: {str(e)}")
