import PyPDF2
import spacy
import re
from typing import Dict, List, Any
from io import BytesIO
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ResumeParser:
    def __init__(self):
        try:
            # Load spaCy model (download with: python -m spacy download en_core_web_sm)
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            logger.error("spaCy model not found. Please install with: python -m spacy download en_core_web_sm")
            self.nlp = None
    
    def extract_text_from_pdf(self, pdf_file: BytesIO) -> str:
        """Extract text from PDF file"""
        try:
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            text = ""
            
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
            
            return text.strip()
        except Exception as e:
            logger.error(f"Error extracting text from PDF: {str(e)}")
            return ""
    
    def extract_contact_info(self, text: str) -> Dict[str, str]:
        """Extract contact information from resume text"""
        contact_info = {}
        
        # Email extraction
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        emails = re.findall(email_pattern, text)
        if emails:
            contact_info['email'] = emails[0]
        
        # Phone number extraction
        phone_pattern = r'(\+?1[-.\s]?)?$$?([0-9]{3})$$?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})'
        phones = re.findall(phone_pattern, text)
        if phones:
            contact_info['phone'] = ''.join(phones[0])
        
        # LinkedIn extraction
        linkedin_pattern = r'linkedin\.com/in/[\w-]+'
        linkedin = re.findall(linkedin_pattern, text.lower())
        if linkedin:
            contact_info['linkedin'] = f"https://{linkedin[0]}"
        
        # Name extraction (first line that looks like a name)
        lines = text.split('\n')
        for line in lines[:5]:  # Check first 5 lines
            line = line.strip()
            if len(line.split()) >= 2 and len(line) < 50 and not any(char.isdigit() for char in line):
                if '@' not in line and 'http' not in line.lower():
                    contact_info['name'] = line
                    break
        
        return contact_info
    
    def extract_skills(self, text: str) -> List[str]:
        """Extract skills from resume text using NLP and pattern matching"""
        skills = set()
        
        # Common technical skills
        tech_skills = [
            'python', 'java', 'javascript', 'react', 'node.js', 'angular', 'vue.js',
            'html', 'css', 'sql', 'mongodb', 'postgresql', 'mysql', 'redis',
            'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'git', 'jenkins',
            'fastapi', 'django', 'flask', 'spring', 'express.js', 'tensorflow',
            'pytorch', 'scikit-learn', 'pandas', 'numpy', 'matplotlib', 'seaborn',
            'machine learning', 'deep learning', 'data science', 'artificial intelligence',
            'nlp', 'computer vision', 'devops', 'ci/cd', 'agile', 'scrum'
        ]
        
        text_lower = text.lower()
        
        # Find technical skills
        for skill in tech_skills:
            if skill in text_lower:
                skills.add(skill.title())
        
        # Use spaCy for entity recognition if available
        if self.nlp:
            doc = self.nlp(text)
            for ent in doc.ents:
                if ent.label_ in ['ORG', 'PRODUCT']:
                    skills.add(ent.text)
        
        return list(skills)
    
    def extract_experience(self, text: str) -> List[Dict[str, Any]]:
        """Extract work experience from resume text"""
        experience = []
        
        # Look for experience section
        experience_keywords = ['experience', 'work history', 'employment', 'professional experience']
        lines = text.split('\n')
        
        in_experience_section = False
        current_job = {}
        
        for i, line in enumerate(lines):
            line = line.strip()
            if not line:
                continue
            
            # Check if we're entering experience section
            if any(keyword in line.lower() for keyword in experience_keywords):
                in_experience_section = True
                continue
            
            # Check if we're leaving experience section
            if in_experience_section and any(keyword in line.lower() for keyword in ['education', 'skills', 'projects']):
                if current_job:
                    experience.append(current_job)
                break
            
            if in_experience_section:
                # Look for job titles and companies
                if re.search(r'\b(manager|developer|engineer|analyst|specialist|coordinator|director)\b', line.lower()):
                    if current_job:
                        experience.append(current_job)
                    current_job = {'title': line, 'description': ''}
                elif current_job and line:
                    current_job['description'] += line + ' '
        
        if current_job:
            experience.append(current_job)
        
        return experience
    
    def extract_education(self, text: str) -> List[Dict[str, Any]]:
        """Extract education information from resume text"""
        education = []
        
        # Look for education section
        education_keywords = ['education', 'academic', 'degree', 'university', 'college']
        lines = text.split('\n')
        
        in_education_section = False
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            # Check if we're entering education section
            if any(keyword in line.lower() for keyword in education_keywords):
                in_education_section = True
                continue
            
            # Check if we're leaving education section
            if in_education_section and any(keyword in line.lower() for keyword in ['experience', 'skills', 'projects']):
                break
            
            if in_education_section:
                # Look for degree patterns
                degree_pattern = r'\b(bachelor|master|phd|doctorate|associate|b\.s\.|m\.s\.|b\.a\.|m\.a\.)\b'
                if re.search(degree_pattern, line.lower()):
                    education.append({'degree': line})
        
        return education
    
    def parse_resume(self, pdf_file: BytesIO, filename: str) -> Dict[str, Any]:
        """Main method to parse resume and extract all information"""
        try:
            # Extract text from PDF
            text = self.extract_text_from_pdf(pdf_file)
            
            if not text:
                return {"error": "Could not extract text from PDF"}
            
            # Extract all information
            parsed_data = {
                "filename": filename,
                "raw_text": text,
                "contact_info": self.extract_contact_info(text),
                "skills": self.extract_skills(text),
                "experience": self.extract_experience(text),
                "education": self.extract_education(text),
                "parsed_at": datetime.now(timezone.utc).isoformat()
            }
            
            return parsed_data
            
        except Exception as e:
            logger.error(f"Error parsing resume: {str(e)}")
            return {"error": f"Error parsing resume: {str(e)}"}

# Global parser instance
resume_parser = ResumeParser()
