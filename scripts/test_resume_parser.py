import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.resume_parser import resume_parser
from backend.resume_analyzer import resume_analyzer
from io import BytesIO

async def test_resume_parsing():
    """Test resume parsing functionality with sample data"""
    
    # Sample resume text for testing
    sample_resume_text = """
    John Doe
    Software Engineer
    john.doe@email.com
    (555) 123-4567
    linkedin.com/in/johndoe
    
    EXPERIENCE
    Senior Software Engineer - TechCorp Inc (2020-2023)
    • Developed scalable web applications using Python, Django, and React
    • Led a team of 5 developers in building microservices architecture
    • Implemented CI/CD pipelines using Jenkins and Docker
    • Increased application performance by 40% through optimization
    
    Software Developer - StartupXYZ (2018-2020)
    • Built REST APIs using FastAPI and PostgreSQL
    • Collaborated with cross-functional teams in Agile environment
    • Developed mobile applications using React Native
    
    EDUCATION
    Bachelor of Science in Computer Science
    University of Technology (2014-2018)
    GPA: 3.8/4.0
    
    SKILLS
    Programming Languages: Python, JavaScript, Java, TypeScript
    Web Technologies: React, Angular, Node.js, Django, FastAPI
    Databases: PostgreSQL, MongoDB, Redis
    Cloud Platforms: AWS, Azure, Docker, Kubernetes
    Tools: Git, Jenkins, JIRA, Agile, Scrum
    
    CERTIFICATIONS
    AWS Certified Solutions Architect
    Certified Scrum Master
    """
    
    print("Testing Resume Parser...")
    print("=" * 50)
    
    # Test text parsing (simulating PDF extraction)
    parsed_data = {
        'filename': 'test_resume.pdf',
        'raw_text': sample_resume_text,
        'contact_info': resume_parser.extract_contact_info(sample_resume_text),
        'skills': resume_parser.extract_skills(sample_resume_text),
        'experience': resume_parser.extract_experience(sample_resume_text),
        'education': resume_parser.extract_education(sample_resume_text)
    }
    
    print("1. Contact Information:")
    for key, value in parsed_data['contact_info'].items():
        print(f"   {key}: {value}")
    
    print(f"\n2. Skills Found ({len(parsed_data['skills'])}):")
    for skill in parsed_data['skills']:
        print(f"   • {skill}")
    
    print(f"\n3. Experience Entries ({len(parsed_data['experience'])}):")
    for i, exp in enumerate(parsed_data['experience'], 1):
        print(f"   {i}. {exp.get('title', 'N/A')}")
        if exp.get('description'):
            print(f"      Description: {exp['description'][:100]}...")
    
    print(f"\n4. Education Entries ({len(parsed_data['education'])}):")
    for i, edu in enumerate(parsed_data['education'], 1):
        print(f"   {i}. {edu.get('degree', 'N/A')}")
    
    # Test advanced analysis
    print("\n" + "=" * 50)
    print("Testing Advanced Resume Analysis...")
    
    quality_analysis = resume_analyzer.analyze_resume_quality(parsed_data)
    
    print(f"\n5. Quality Score: {quality_analysis['quality_score']}/100")
    
    print(f"\n6. Strengths ({len(quality_analysis['strengths'])}):")
    for strength in quality_analysis['strengths']:
        print(f"   • {strength}")
    
    print(f"\n7. Weaknesses ({len(quality_analysis['weaknesses'])}):")
    for weakness in quality_analysis['weaknesses']:
        print(f"   • {weakness}")
    
    print(f"\n8. Suggestions ({len(quality_analysis['suggestions'])}):")
    for suggestion in quality_analysis['suggestions']:
        print(f"   • {suggestion}")
    
    # Test job matching
    sample_job_description = """
    We are looking for a Senior Python Developer with 3+ years of experience.
    Required skills: Python, Django, React, PostgreSQL, AWS, Docker, Git.
    Experience with Agile methodologies and CI/CD pipelines preferred.
    """
    
    print("\n" + "=" * 50)
    print("Testing Job Matching...")
    
    job_match = resume_analyzer.match_job_requirements(parsed_data, sample_job_description)
    
    print(f"\n9. Job Match Analysis:")
    print(f"   Match Percentage: {job_match['match_percentage']}%")
    print(f"   Matched Skills: {', '.join(job_match['matched_skills'])}")
    print(f"   Missing Skills: {', '.join(job_match['missing_skills'])}")
    
    print(f"\n10. Recommendations:")
    for rec in job_match['recommendations']:
        print(f"   • {rec}")
    
    # Test insights generation
    insights = resume_analyzer.generate_resume_insights(parsed_data)
    
    print("\n" + "=" * 50)
    print("Resume Insights Summary:")
    print(f"   Total Skills: {insights['summary']['total_skills']}")
    print(f"   Experience Entries: {insights['summary']['total_experience_entries']}")
    print(f"   Education Entries: {insights['summary']['total_education_entries']}")
    print(f"   Has Contact Info: {insights['summary']['has_contact_info']}")
    
    if insights['improvement_areas']:
        print(f"\n   Improvement Areas:")
        for area in insights['improvement_areas']:
            print(f"   • {area}")
    
    print("\n" + "=" * 50)
    print("Resume Parser Testing Completed Successfully!")

if __name__ == "__main__":
    asyncio.run(test_resume_parsing())
