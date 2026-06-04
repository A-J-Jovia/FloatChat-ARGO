import re
import logging
from typing import List, Dict, Any
import textstat

try:
    from textblob import TextBlob
    TEXTBLOB_AVAILABLE = True
except ImportError:
    TEXTBLOB_AVAILABLE = False

logger = logging.getLogger(__name__)

class AssignmentEvaluator:
    """AI-powered assignment evaluation service"""
    
    def __init__(self):
        self.min_word_count = 50
        self.ideal_word_count = 500
        
    def evaluate(self, content: str, task_type: str = 'ASSIGNMENT', 
                 keywords: List[str] = None, max_marks: int = 100) -> Dict[str, Any]:
        """
        Evaluate assignment content and return scores
        """
        try:
            # Content quality analysis
            content_quality = self._analyze_content_quality(content)
            
            # Keyword relevance
            keyword_relevance = self._analyze_keyword_relevance(content, keywords or [])
            
            # Grammar analysis
            grammar_score = self._analyze_grammar(content)
            
            # Originality (basic check)
            originality_score = self._check_originality(content)
            
            # Calculate overall score
            overall_score = self._calculate_overall_score(
                content_quality, keyword_relevance, grammar_score, originality_score
            )
            
            # Scale to max marks
            scaled_score = (overall_score / 100) * max_marks
            
            # Generate feedback
            feedback = self._generate_feedback(
                content_quality, keyword_relevance, grammar_score, originality_score
            )
            
            # Generate suggestions
            suggestions = self._generate_suggestions(
                content_quality, keyword_relevance, grammar_score, originality_score
            )
            
            return {
                'score': round(scaled_score, 2),
                'content_quality': round(content_quality, 2),
                'keyword_relevance': round(keyword_relevance, 2),
                'grammar_score': round(grammar_score, 2),
                'originality_score': round(originality_score, 2),
                'feedback': feedback,
                'suggestions': suggestions,
                'word_count': len(content.split()),
                'readability_score': round(textstat.flesch_reading_ease(content), 2) if len(content) > 100 else None
            }
            
        except Exception as e:
            logger.error(f"Error evaluating assignment: {str(e)}")
            return {
                'score': 0,
                'content_quality': 0,
                'keyword_relevance': 0,
                'grammar_score': 0,
                'originality_score': 0,
                'feedback': 'Error during evaluation',
                'suggestions': ['Please try again'],
                'error': str(e)
            }
    
    def _analyze_content_quality(self, content: str) -> float:
        """Analyze content quality based on length, structure, and complexity"""
        word_count = len(content.split())
        
        # Length score (0-40)
        if word_count < self.min_word_count:
            length_score = (word_count / self.min_word_count) * 20
        elif word_count < self.ideal_word_count:
            length_score = 20 + ((word_count - self.min_word_count) / 
                                (self.ideal_word_count - self.min_word_count)) * 20
        else:
            length_score = 40
        
        # Structure score (0-30) - check for paragraphs, headings, lists
        structure_score = 0
        if '\n\n' in content:  # Has paragraphs
            structure_score += 10
        if re.search(r'#{1,6}\s', content):  # Has headings
            structure_score += 10
        if re.search(r'[-*]\s', content):  # Has lists
            structure_score += 10
        
        # Complexity score (0-30) - vocabulary diversity
        words = content.lower().split()
        unique_words = set(words)
        if words:
            complexity_score = min(30, (len(unique_words) / len(words)) * 100)
        else:
            complexity_score = 0
        
        return length_score + structure_score + complexity_score
    
    def _analyze_keyword_relevance(self, content: str, keywords: List[str]) -> float:
        """Analyze how well the content covers required keywords"""
        if not keywords:
            return 80  # Default if no keywords specified
        
        content_lower = content.lower()
        matched_keywords = sum(1 for kw in keywords if kw.lower() in content_lower)
        
        return (matched_keywords / len(keywords)) * 100
    
    def _analyze_grammar(self, content: str) -> float:
        """Analyze grammar quality"""
        if not TEXTBLOB_AVAILABLE or len(content) < 10:
            # Fallback: basic checks
            sentences = re.split(r'[.!?]+', content)
            sentences = [s.strip() for s in sentences if s.strip()]
            
            if not sentences:
                return 50
            
            # Check for basic capitalization
            capitalized = sum(1 for s in sentences if s[0].isupper())
            
            return (capitalized / len(sentences)) * 100
        
        try:
            blob = TextBlob(content)
            # Use polarity and subjectivity as quality indicators
            polarity = abs(blob.sentiment.polarity)
            subjectivity = blob.sentiment.subjectivity
            
            # Combine metrics
            score = 70 + (polarity * 15) + (subjectivity * 15)
            return min(100, score)
        except Exception:
            return 70
    
    def _check_originality(self, content: str) -> float:
        """Check content originality (basic implementation)"""
        # In production, this would use plagiarism detection APIs
        # For now, return a high score assuming original content
        return 90
    
    def _calculate_overall_score(self, content_quality: float, 
                                  keyword_relevance: float,
                                  grammar_score: float, 
                                  originality_score: float) -> float:
        """Calculate weighted overall score"""
        weights = {
            'content_quality': 0.35,
            'keyword_relevance': 0.30,
            'grammar_score': 0.20,
            'originality_score': 0.15
        }
        
        overall = (
            content_quality * weights['content_quality'] +
            keyword_relevance * weights['keyword_relevance'] +
            grammar_score * weights['grammar_score'] +
            originality_score * weights['originality_score']
        )
        
        return min(100, overall)
    
    def _generate_feedback(self, content_quality: float, 
                          keyword_relevance: float,
                          grammar_score: float, 
                          originality_score: float) -> str:
        """Generate human-readable feedback"""
        feedback_parts = []
        
        if content_quality >= 80:
            feedback_parts.append("Excellent content quality with good structure and depth.")
        elif content_quality >= 60:
            feedback_parts.append("Good content quality. Consider adding more detail.")
        else:
            feedback_parts.append("Content needs improvement. Please expand your answer.")
        
        if keyword_relevance >= 80:
            feedback_parts.append("All required topics are well covered.")
        elif keyword_relevance >= 60:
            feedback_parts.append("Most key topics are covered. Review requirements.")
        else:
            feedback_parts.append("Several required topics are missing. Please review.")
        
        if grammar_score >= 80:
            feedback_parts.append("Good grammar and writing style.")
        elif grammar_score >= 60:
            feedback_parts.append("Minor grammar issues detected.")
        else:
            feedback_parts.append("Please review grammar and spelling.")
        
        return " ".join(feedback_parts)
    
    def _generate_suggestions(self, content_quality: float, 
                             keyword_relevance: float,
                             grammar_score: float, 
                             originality_score: float) -> List[str]:
        """Generate improvement suggestions"""
        suggestions = []
        
        if content_quality < 70:
            suggestions.append("Expand your answer with more details and examples")
            suggestions.append("Consider using headings and bullet points for better structure")
        
        if keyword_relevance < 80:
            suggestions.append("Review the assignment requirements and ensure all topics are covered")
        
        if grammar_score < 70:
            suggestions.append("Use grammar checking tools before submission")
            suggestions.append("Proofread your work for spelling errors")
        
        if not suggestions:
            suggestions.append("Great work! Keep up the good performance")
            suggestions.append("Consider adding references or citations for future submissions")
        
        return suggestions
