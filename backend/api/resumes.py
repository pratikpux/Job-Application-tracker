from fastapi import APIRouter, HTTPException, UploadFile, File, Depends
from typing import List
from datetime import datetime, timezone
from bson import ObjectId
from io import BytesIO
from ..main import resumes_collection, ResumeData
from ..resume_parser import resume_parser

router = APIRouter(prefix="/api/resumes", tags=["resumes"])

@router.post("/upload", response_model=dict)
async def upload_resume(file: UploadFile = File(...)):
    """Upload and parse a resume"""
    try:
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
        # Read file content
        content = await file.read()
        pdf_file = BytesIO(content)
        
        # Parse resume
        parsed_data = resume_parser.parse_resume(pdf_file, file.filename)
        
        if "error" in parsed_data:
            raise HTTPException(status_code=400, detail=parsed_data["error"])
        
        # Save to database
        resume_doc = {
            "filename": file.filename,
            "upload_date": datetime.now(timezone.utc),
            "parsed_data": parsed_data,
            "skills": parsed_data.get("skills", []),
            "experience": parsed_data.get("experience", []),
            "education": parsed_data.get("education", []),
            "contact_info": parsed_data.get("contact_info", {})
        }
        
        result = await resumes_collection.insert_one(resume_doc)
        
        return {
            "id": str(result.inserted_id),
            "message": "Resume uploaded and parsed successfully",
            "parsed_data": parsed_data
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading resume: {str(e)}")

@router.get("/", response_model=List[dict])
async def get_resumes():
    """Get all uploaded resumes"""
    try:
        resumes = []
        async for resume in resumes_collection.find().sort("upload_date", -1):
            resume["id"] = str(resume["_id"])
            del resume["_id"]
            # Remove raw text for list view
            if "parsed_data" in resume and "raw_text" in resume["parsed_data"]:
                del resume["parsed_data"]["raw_text"]
            resumes.append(resume)
        
        return resumes
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching resumes: {str(e)}")

@router.get("/{resume_id}", response_model=dict)
async def get_resume(resume_id: str):
    """Get a specific resume by ID"""
    try:
        if not ObjectId.is_valid(resume_id):
            raise HTTPException(status_code=400, detail="Invalid resume ID")
        
        resume = await resumes_collection.find_one({"_id": ObjectId(resume_id)})
        
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        
        resume["id"] = str(resume["_id"])
        del resume["_id"]
        
        return resume
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching resume: {str(e)}")

@router.delete("/{resume_id}", response_model=dict)
async def delete_resume(resume_id: str):
    """Delete a resume"""
    try:
        if not ObjectId.is_valid(resume_id):
            raise HTTPException(status_code=400, detail="Invalid resume ID")
        
        result = await resumes_collection.delete_one({"_id": ObjectId(resume_id)})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Resume not found")
        
        return {"message": "Resume deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting resume: {str(e)}")

@router.post("/{resume_id}/auto-fill", response_model=dict)
async def auto_fill_application(resume_id: str, job_description: str):
    """Auto-fill job application form using resume data"""
    try:
        if not ObjectId.is_valid(resume_id):
            raise HTTPException(status_code=400, detail="Invalid resume ID")
        
        resume = await resumes_collection.find_one({"_id": ObjectId(resume_id)})
        
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        
        # Extract relevant information for auto-fill
        contact_info = resume.get("contact_info", {})
        skills = resume.get("skills", [])
        experience = resume.get("experience", [])
        
        # Create auto-fill suggestions
        auto_fill_data = {
            "applicant_name": contact_info.get("name", ""),
            "email": contact_info.get("email", ""),
            "phone": contact_info.get("phone", ""),
            "linkedin": contact_info.get("linkedin", ""),
            "relevant_skills": skills[:10],  # Top 10 skills
            "experience_summary": experience[0].get("description", "") if experience else "",
            "resume_id": resume_id
        }
        
        return {
            "auto_fill_data": auto_fill_data,
            "message": "Auto-fill data generated successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating auto-fill data: {str(e)}")
