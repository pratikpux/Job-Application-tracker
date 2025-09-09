import spacy
import re
from typing import List, Dict, Set, Tuple
from collections import Counter
import logging

logger = logging.getLogger(__name__)

class AdvancedNLPProcessor:
    def __init__(self):
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            logger.error("spaCy model not found. Install with: python -m spacy download en_core_web_sm")
            self.nlp = None
    
    def extract_entities(self, text: str) -> Dict[str, List[str]]:
        """Extract named entities from text"""
        if not self.nlp:
            return {}
        
        doc = self.nlp(text)
        entities = {
            'PERSON': [],
            'ORG': [],
            'GPE': [],  # Geopolitical entities (cities, countries)
            'DATE': [],
            'MONEY': [],
            'PRODUCT': []
        }
        
        for ent in doc.ents:
            if ent.label_ in entities:
                entities[ent.label_].append(ent.text.strip())
        
        # Remove duplicates while preserving order
        for key in entities:
            entities[key] = list(dict.fromkeys(entities[key]))
        
        return entities
    
    def extract_skills_advanced(self, text: str) -> Dict[str, List[str]]:
        """Advanced skill extraction with categorization"""
        
        # Comprehensive skill categories
        skill_categories = {
            'programming_languages': [
                'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'go', 'rust',
                'php', 'ruby', 'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl'
            ],
            'web_technologies': [
                'html', 'css', 'react', 'angular', 'vue.js', 'node.js', 'express.js',
                'django', 'flask', 'fastapi', 'spring', 'laravel', 'rails', 'asp.net'
            ],
            'databases': [
                'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'cassandra',
                'oracle', 'sql server', 'sqlite', 'dynamodb', 'neo4j'
            ],
            'cloud_platforms': [
                'aws', 'azure', 'gcp', 'google cloud', 'heroku', 'digitalocean',
                'vercel', 'netlify', 'firebase'
            ],
            'devops_tools': [
                'docker', 'kubernetes', 'jenkins', 'gitlab ci', 'github actions',
                'terraform', 'ansible', 'chef', 'puppet', 'vagrant'
            ],
            'data_science': [
                'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'scikit-learn',
                'pandas', 'numpy', 'matplotlib', 'seaborn', 'jupyter', 'tableau', 'power bi'
            ],
            'mobile_development': [
                'ios', 'android', 'react native', 'flutter', 'xamarin', 'ionic'
            ],
            'soft_skills': [
                'leadership', 'communication', 'teamwork', 'problem solving',
                'project management', 'agile', 'scrum', 'kanban'
            ]
        }
        
        text_lower = text.lower()
        found_skills = {category: [] for category in skill_categories}
        
        for category, skills in skill_categories.items():
            for skill in skills:
                if skill in text_lower:
                    found_skills[category].append(skill.title())
        
        # Remove empty categories
        found_skills = {k: v for k, v in found_skills.items() if v}
        
        return found_skills
    
    def extract_experience_years(self, text: str) -> Dict[str, int]:
        """Extract years of experience for different technologies"""
        experience_patterns = [
            r'(\d+)\+?\s*years?\s+(?:of\s+)?(?:experience\s+)?(?:with\s+|in\s+)?([a-zA-Z\s\.\+#]+)',
            r'([a-zA-Z\s\.\+#]+)\s*[-–]\s*(\d+)\+?\s*years?',
            r'(\d+)\+?\s*yrs?\s+([a-zA-Z\s\.\+#]+)'
        ]
        
        experience_dict = {}
        
        for pattern in experience_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                if len(match) == 2:
                    try:
                        years = int(match[0]) if match[0].isdigit() else int(match[1])
                        tech = match[1] if match[0].isdigit() else match[0]
                        tech = tech.strip().lower()
                        
                        if len(tech) > 2 and years <= 50:  # Reasonable bounds
                            experience_dict[tech] = years
                    except ValueError:
                        continue
        
        return experience_dict
    
    def extract_certifications(self, text: str) -> List[str]:
        """Extract professional certifications"""
        cert_patterns = [
            r'certified\s+([a-zA-Z\s]+)',
            r'([a-zA-Z\s]*)\s+certification',
            r'(AWS|Azure|GCP|Google)\s+([a-zA-Z\s]+)',
            r'(PMP|CISSP|CISA|CISM|CEH|OSCP)',
            r'(Scrum Master|Product Owner)',
            r'(CompTIA|Cisco|Microsoft|Oracle)\s+([a-zA-Z\s\+]+)'
        ]
        
        certifications = []
        
        for pattern in cert_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                if isinstance(match, tuple):
                    cert = ' '.join(match).strip()
                else:
                    cert = match.strip()
                
                if len(cert) > 2:
                    certifications.append(cert)
        
        return list(set(certifications))
    
    def extract_education_details(self, text: str) -> List[Dict[str, str]]:
        """Enhanced education extraction with GPA, honors, etc."""
        education_list = []
        
        # Degree patterns
        degree_patterns = [
            r'(Bachelor|Master|PhD|Doctorate|Associate|B\.S\.|M\.S\.|B\.A\.|M\.A\.|MBA|Ph\.D\.)\s+(?:of\s+|in\s+)?([a-zA-Z\s]+)',
            r'(B\.Tech|M\.Tech|B\.E\.|M\.E\.)\s+(?:in\s+)?([a-zA-Z\s]+)'
        ]
        
        # University patterns
        university_pattern = r'(University|College|Institute|School)\s+of\s+([a-zA-Z\s]+)|([a-zA-Z\s]+)\s+(University|College|Institute)'
        
        # GPA pattern
        gpa_pattern = r'GPA:?\s*(\d+\.?\d*)\s*(?:/\s*(\d+\.?\d*))?'
        
        # Graduation year pattern
        year_pattern = r'(19|20)\d{2}'
        
        lines = text.split('\n')
        current_education = {}
        
        for line in lines:
            line = line.strip()
            
            # Check for degree
            for pattern in degree_patterns:
                matches = re.findall(pattern, line, re.IGNORECASE)
                for match in matches:
                    if current_education:
                        education_list.append(current_education)
                    current_education = {
                        'degree': f"{match[0]} {match[1]}".strip(),
                        'institution': '',
                        'year': '',
                        'gpa': ''
                    }
            
            # Check for university
            uni_matches = re.findall(university_pattern, line, re.IGNORECASE)
            if uni_matches and current_education:
                for match in uni_matches:
                    institution = ' '.join([part for part in match if part]).strip()
                    current_education['institution'] = institution
            
            # Check for GPA
            gpa_matches = re.findall(gpa_pattern, line)
            if gpa_matches and current_education:
                gpa = gpa_matches[0][0]
                current_education['gpa'] = gpa
            
            # Check for year
            year_matches = re.findall(year_pattern, line)
            if year_matches and current_education:
                current_education['year'] = year_matches[-1] + year_matches[-1][1:]
        
        if current_education:
            education_list.append(current_education)
        
        return education_list
    
    def calculate_resume_score(self, parsed_data: Dict) -> Dict[str, float]:
        """Calculate a comprehensive resume score"""
        scores = {
            'completeness': 0.0,
            'experience': 0.0,
            'skills': 0.0,
            'education': 0.0,
            'overall': 0.0
        }
        
        # Completeness score (0-25 points)
        contact_info = parsed_data.get('contact_info', {})
        completeness_factors = [
            'name' in contact_info,
            'email' in contact_info,
            'phone' in contact_info,
            len(parsed_data.get('skills', [])) > 0,
            len(parsed_data.get('experience', [])) > 0
        ]
        scores['completeness'] = sum(completeness_factors) * 5
        
        # Experience score (0-25 points)
        experience = parsed_data.get('experience', [])
        if experience:
            scores['experience'] = min(len(experience) * 5, 25)
        
        # Skills score (0-25 points)
        skills = parsed_data.get('skills', [])
        if skills:
            scores['skills'] = min(len(skills) * 2, 25)
        
        # Education score (0-25 points)
        education = parsed_data.get('education', [])
        if education:
            scores['education'] = min(len(education) * 12.5, 25)
        
        # Overall score
        scores['overall'] = sum([
            scores['completeness'],
            scores['experience'],
            scores['skills'],
            scores['education']
        ])
        
        return scores

# Global advanced NLP processor instance
advanced_nlp = AdvancedNLPProcessor()
