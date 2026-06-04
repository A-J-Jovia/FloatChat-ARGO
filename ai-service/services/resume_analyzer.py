import re
import logging
from typing import Dict, Any, List
import io

try:
    import PyPDF2
    PDF_AVAILABLE = True
except ImportError:
    PDF_AVAILABLE = False

try:
    from docx import Document
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False

logger = logging.getLogger(__name__)

class ResumeAnalyzer:
    """AI-powered resume analysis service"""
    
    # Industry-specific keywords
    INDUSTRY_KEYWORDS = {
        'Software Development': [
            'java', 'python', 'javascript', 'react', 'angular', 'node.js', 
            'spring', 'django', 'sql', 'nosql', 'aws', 'docker', 'kubernetes',
            'git', 'agile', 'scrum', 'ci/cd', 'microservices', 'rest api'
        ],
        'Data Science': [
            'python', 'r', 'sql', 'machine learning', 'deep learning', 
            'tensorflow', 'pytorch', 'pandas', 'numpy', 'scikit-learn',
            'data visualization', 'statistics', 'big data', 'spark', 'hadoop'
        ],
        'Web Development': [
            'html', 'css', 'javascript', 'react', 'vue', 'angular', 
            'node.js', 'express', 'mongodb', 'mysql', 'responsive design',
            'bootstrap', 'tailwind', 'webpack', 'npm'
        ],
        'Cloud Computing': [
            'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform',
            'jenkins', 'ansible', 'linux', 'networking', 'security',
            'devops', 'ci/cd', 'infrastructure as code'
        ]
    }
    
    # ATS-friendly section headers
    ATS_SECTIONS = [
        'summary', 'objective', 'experience', 'education', 'skills',
        'projects', 'certifications', 'achievements', 'publications'
    ]
    
    def __init__(self):
        pass
    
    def analyze(self, resume_file) -> Dict[str, Any]:
        """
        Analyze resume and return comprehensive feedback
        """
        try:
            # Extract text from resume
            text = self._extract_text(resume_file)
            
            if not text:
                return {
                    'error': 'Could not extract text from resume',
                    'ats_score': 0,
                    'keyword_match': 0,
                    'formatting_score': 0
                }
            
            # ATS compatibility score
            ats_score = self._analyze_ats_compatibility(text)
            
            # Keyword matching
            keyword_match = self._analyze_keywords(text)
            
            # Formatting score
            formatting_score = self._analyze_formatting(text)
            
            # Missing skills
            missing_skills = self._identify_missing_skills(text)
            
            # Suggestions
            suggestions = self._generate_suggestions(text, ats_score, keyword_match, formatting_score)
            
            # Industry fit
            industry_fit = self._analyze_industry_fit(text)
            
            return {
                'ats_score': round(ats_score, 2),
                'keyword_match': round(keyword_match, 2),
                'formatting_score': round(formatting_score, 2),
                'missing_skills': missing_skills,
                'suggestions': suggestions,
                'industry_fit': industry_fit,
                'word_count': len(text.split()),
                'contact_info': self._extract_contact_info(text)
            }
            
        except Exception as e:
            logger.error(f"Error analyzing resume: {str(e)}")
            return {
                'error': str(e),
                'ats_score': 0,
                'keyword_match': 0,
                'formatting_score': 0
            }
    
    def _extract_text(self, resume_file) -> str:
        """Extract text from PDF or DOCX file"""
        filename = resume_file.filename.lower()
        
        try:
            if filename.endswith('.pdf') and PDF_AVAILABLE:
                pdf_reader = PyPDF2.PdfReader(io.BytesIO(resume_file.read()))
                text = ''
                for page in pdf_reader.pages:
                    text += page.extract_text() + '\n'
                return text
            
            elif filename.endswith('.docx') and DOCX_AVAILABLE:
                doc = Document(io.BytesIO(resume_file.read()))
                text = '\n'.join([paragraph.text for paragraph in doc.paragraphs])
                return text
            
            elif filename.endswith('.txt'):
                return resume_file.read().decode('utf-8')
            
            else:
                # Try to read as text
                try:
                    return resume_file.read().decode('utf-8')
                except:
                    logger.error(f"Unsupported file format: {filename}")
                    return ''
                    
        except Exception as e:
            logger.error(f"Error extracting text: {str(e)}")
            return ''
    
    def _analyze_ats_compatibility(self, text: str) -> float:
        """Analyze ATS compatibility"""
        score = 0
        text_lower = text.lower()
        
        # Check for standard sections (40 points)
        sections_found = sum(1 for section in self.ATS_SECTIONS 
                           if section in text_lower)
        score += (sections_found / len(self.ATS_SECTIONS)) * 40
        
        # Check for contact information (20 points)
        if re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text):
            score += 10
        if re.search(r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b', text):
            score += 10
        
        # Check for bullet points (20 points)
        bullet_count = text.count('•') + text.count('-') + text.count('*')
        score += min(20, bullet_count * 2)
        
        # Check length (20 points)
        word_count = len(text.split())
        if 300 <= word_count <= 1000:
            score += 20
        elif word_count > 1000:
            score += 10
        else:
            score += (word_count / 300) * 20
        
        return min(100, score)
    
    def _analyze_keywords(self, text: str) -> float:
        """Analyze keyword presence"""
        text_lower = text.lower()
        all_keywords = set()
        
        for industry_keywords in self.INDUSTRY_KEYWORDS.values():
            all_keywords.update(industry_keywords)
        
        matched = sum(1 for kw in all_keywords if kw in text_lower)
        
        return (matched / min(len(all_keywords), 20)) * 100
    
    def _analyze_formatting(self, text: str) -> float:
        """Analyze formatting quality"""
        score = 100
        
        # Penalize for common formatting issues
        if text.count('\n\n\n') > 5:  # Too many blank lines
            score -= 10
        
        if len([line for line in text.split('\n') if len(line) > 150]) > 5:  # Lines too long
            score -= 10
        
        if text.count('  ') > 20:  # Multiple spaces
            score -= 10
        
        # Check for consistent formatting
        lines = text.split('\n')
        if len(lines) > 0:
            capitalized_lines = sum(1 for line in lines if line and line[0].isupper())
            if capitalized_lines / len(lines) < 0.5:
                score -= 10
        
        return max(0, score)
    
    def _identify_missing_skills(self, text: str) -> List[str]:
        """Identify missing important skills"""
        text_lower = text.lower()
        missing = []
        
        # Common skills that should be present
        essential_skills = [
            'communication', 'teamwork', 'problem solving', 'leadership',
            'time management', 'critical thinking', 'adaptability'
        ]
        
        for skill in essential_skills:
            if skill not in text_lower:
                missing.append(skill)
        
        return missing[:5]
    
    def _generate_suggestions(self, text: str, ats_score: float, 
                             keyword_match: float, formatting_score: float) -> List[str]:
        """Generate improvement suggestions"""
        suggestions = []
        
        if ats_score < 70:
            suggestions.append("Add standard section headers: Summary, Experience, Education, Skills")
            suggestions.append("Ensure your contact information is clearly visible")
        
        if keyword_match < 60:
            suggestions.append("Include more industry-specific keywords from job descriptions")
            suggestions.append("Add technical skills section with relevant technologies")
        
        if formatting_score < 70:
            suggestions.append("Use consistent formatting throughout")
            suggestions.append("Keep line lengths reasonable (under 150 characters)")
            suggestions.append("Use bullet points for better readability")
        
        word_count = len(text.split())
        if word_count < 300:
            suggestions.append("Expand your resume to at least 300 words")
        elif word_count > 1000:
            suggestions.append("Consider condensing your resume to under 1000 words")
        
        if not suggestions:
            suggestions.append("Great resume! Consider adding quantifiable achievements")
            suggestions.append("Keep updating with new skills and experiences")
        
        return suggestions[:6]
    
    def _analyze_industry_fit(self, text: str) -> List[Dict[str, Any]]:
        """Analyze fit for different industries"""
        text_lower = text.lower()
        fits = []
        
        for industry, keywords in self.INDUSTRY_KEYWORDS.items():
            matched = sum(1 for kw in keywords if kw in text_lower)
            score = (matched / len(keywords)) * 100
            fits.append({
                'industry': industry,
                'score': round(score, 2)
            })
        
        return sorted(fits, key=lambda x: x['score'], reverse=True)[:3]
    
    def _extract_contact_info(self, text: str) -> Dict[str, str]:
        """Extract contact information from resume"""
        info = {}
        
        # Email
        email_match = re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text)
        if email_match:
            info['email'] = email_match.group()
        
        # Phone
        phone_match = re.search(r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b', text)
        if phone_match:
            info['phone'] = phone_match.group()
        
        # LinkedIn
        linkedin_match = re.search(r'linkedin\.com/in/[\w-]+', text.lower())
        if linkedin_match:
            info['linkedin'] = linkedin_match.group()
        
        return info
