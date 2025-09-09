from typing import Dict, List, Any
import re
from datetime import datetime, timezone
from .nlp_utils import advanced_nlp
import logging

logger = logging.getLogger(__name__)

class ResumeAnalyzer:
    """Advanced resume analysis and matching capabilities"""
    
    def __init__(self):
        self.advanced_nlp = advanced_nlp
    
    def analyze_resume_quality(self, parsed_data: Dict) -> Dict[str, Any]:
        """Comprehensive resume quality analysis"""
        
        analysis = {
            'quality_score': 0.0,
            'strengths': [],
            'weaknesses': [],
            'suggestions': [],
            'keyword_density': {},
            'readability': {},
            'completeness': {}
        }
        
        # Calculate quality scores
        scores = self.advanced_nlp.calculate_resume_score(parsed_data)
        analysis['quality_score'] = scores['overall']
        
        # Analyze completeness
        contact_info = parsed_data.get('contact_info', {})
        skills = parsed_data.get('skills', [])
        experience = parsed_data.get('experience', [])
        education = parsed_data.get('education', [])
        
        # Strengths identification
        if len(skills) >= 10:
            analysis['strengths'].append("Rich skill set with diverse technologies")
        
        if len(experience) >= 3:
            analysis['strengths'].append("Extensive work experience")
        
        if contact_info.get('linkedin'):
            analysis['strengths'].append("Professional LinkedIn profile included")
        
        # Weaknesses identification
        if not contact_info.get('email'):
            analysis['weaknesses'].append("Missing email address")
        
        if len(skills) < 5:
            analysis['weaknesses'].append("Limited technical skills listed")
        
        if len(experience) == 0:
            analysis['weaknesses'].append("No work experience provided")
        
        # Suggestions
        if not contact_info.get('phone'):
            analysis['suggestions'].append("Add phone number for better contact options")
        
        if len(skills) < 10:
            analysis['suggestions'].append("Consider adding more relevant technical skills")
        
        # Keyword density analysis
        raw_text = parsed_data.get('raw_text', '').lower()
        important_keywords = ['python', 'javascript', 'react', 'api', 'database', 'agile', 'team']
        
        for keyword in important_keywords:
            count = raw_text.count(keyword)
            analysis['keyword_density'][keyword] = count
        
        return analysis
    
    def match_job_requirements(self, parsed_data: Dict, job_description: str) -> Dict[str, Any]:
        """Match resume against job requirements"""
        
        job_desc_lower = job_description.lower()
        resume_skills = [skill.lower() for skill in parsed_data.get('skills', [])]
        
        # Extract requirements from job description
        job_skills = self.extract_job_requirements(job_description)
        
        # Calculate match percentage
        matched_skills = []
        missing_skills = []
        
        for skill in job_skills:
            if any(skill.lower() in resume_skill for resume_skill in resume_skills):
                matched_skills.append(skill)
            else:
                missing_skills.append(skill)
        
        match_percentage = (len(matched_skills) / len(job_skills) * 100) if job_skills else 0
        
        return {
            'match_percentage': round(match_percentage, 2),
            'matched_skills': matched_skills,
            'missing_skills': missing_skills,
            'total_requirements': len(job_skills),
            'recommendations': self.generate_recommendations(missing_skills)
        }
    
    def extract_job_requirements(self, job_description: str) -> List[str]:
        """Extract technical requirements from job description"""
        
        # Common technical terms and skills
        tech_terms = [
            'python', 'java', 'javascript', 'react', 'angular', 'vue', 'node.js',
            'django', 'flask', 'fastapi', 'spring', 'express', 'mongodb', 'mysql',
            'postgresql', 'redis', 'aws', 'azure', 'docker', 'kubernetes', 'git',
            'agile', 'scrum', 'rest api', 'graphql', 'microservices', 'ci/cd'
        ]
        
        found_requirements = []
        job_desc_lower = job_description.lower()
        
        for term in tech_terms:
            if term in job_desc_lower:
                found_requirements.append(term)
        
        # Extract years of experience requirements
        exp_pattern = r'(\d+)\+?\s*years?\s+(?:of\s+)?experience'
        exp_matches = re.findall(exp_pattern, job_description, re.IGNORECASE)
        
        if exp_matches:
            years_required = max([int(match) for match in exp_matches])
            found_requirements.append(f"{years_required}+ years experience")
        
        return found_requirements
    
    def generate_recommendations(self, missing_skills: List[str]) -> List[str]:
        """Generate learning recommendations based on missing skills"""
        
        recommendations = []
        
        skill_resources = {
            'python': "Consider taking Python courses on platforms like Coursera or edX",
            'react': "Build React projects and showcase them on GitHub",
            'aws': "Pursue AWS certification to demonstrate cloud expertise",
            'docker': "Practice containerization with Docker through hands-on projects",
            'kubernetes': "Learn Kubernetes through online tutorials and practice labs"
        }
        
        for skill in missing_skills[:5]:  # Top 5 missing skills
            if skill.lower() in skill_resources:
                recommendations.append(skill_resources[skill.lower()])
            else:
                recommendations.append(f"Gain experience with {skill} through online courses or projects")
        
        return recommendations
    
    def generate_resume_insights(self, parsed_data: Dict) -> Dict[str, Any]:
        """Generate comprehensive insights about the resume"""
        
        insights = {
            'summary': {},
            'skill_analysis': {},
            'experience_analysis': {},
            'improvement_areas': []
        }
        
        # Summary statistics
        insights['summary'] = {
            'total_skills': len(parsed_data.get('skills', [])),
            'total_experience_entries': len(parsed_data.get('experience', [])),
            'total_education_entries': len(parsed_data.get('education', [])),
            'has_contact_info': bool(parsed_data.get('contact_info', {}))
        }
        
        # Advanced skill analysis
        if self.advanced_nlp.nlp:
            categorized_skills = self.advanced_nlp.extract_skills_advanced(
                parsed_data.get('raw_text', '')
            )
            insights['skill_analysis'] = {
                'categorized_skills': categorized_skills,
                'skill_diversity': len(categorized_skills),
                'strongest_category': max(categorized_skills.items(), key=lambda x: len(x[1]))[0] if categorized_skills else None
            }
        
        # Experience analysis
        experience = parsed_data.get('experience', [])
        if experience:
            insights['experience_analysis'] = {
                'average_description_length': sum(len(exp.get('description', '')) for exp in experience) / len(experience),
                'has_quantified_achievements': any('$' in exp.get('description', '') or '%' in exp.get('description', '') for exp in experience)
            }
        
        # Improvement areas
        if insights['summary']['total_skills'] < 8:
            insights['improvement_areas'].append("Add more technical skills to strengthen your profile")
        
        if not insights['experience_analysis'].get('has_quantified_achievements', False):
            insights['improvement_areas'].append("Include quantified achievements in your experience descriptions")
        
        return insights

# Global resume analyzer instance
resume_analyzer = ResumeAnalyzer()
