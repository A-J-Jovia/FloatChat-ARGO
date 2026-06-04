import logging
import numpy as np
from typing import Dict, Any, List
from datetime import datetime

logger = logging.getLogger(__name__)

class PerformancePredictor:
    """ML-based student performance prediction service"""
    
    def __init__(self):
        # In production, load trained models here
        pass
    
    def predict(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Predict student performance based on historical data
        """
        try:
            student_id = data.get('student_id')
            marks_history = data.get('marks_history', [])
            attendance = data.get('attendance', 0)
            assignment_scores = data.get('assignment_scores', [])
            current_semester = data.get('current_semester', 1)
            
            # Calculate trend
            trend = self._calculate_trend(marks_history)
            
            # Predict next semester marks
            predicted_marks = self._predict_next_marks(marks_history, trend)
            
            # Calculate predicted CGPA
            predicted_cgpa = self._calculate_predicted_cgpa(
                marks_history, predicted_marks, current_semester
            )
            
            # Determine semester outcome
            outcome = self._determine_outcome(predicted_cgpa, attendance, assignment_scores)
            
            # Identify risk factors
            risk_factors = self._identify_risk_factors(
                marks_history, attendance, assignment_scores
            )
            
            # Generate recommendations
            recommendations = self._generate_recommendations(
                risk_factors, marks_history, assignment_scores
            )
            
            # Calculate confidence
            confidence = self._calculate_confidence(marks_history)
            
            return {
                'student_id': student_id,
                'predicted_cgpa': round(predicted_cgpa, 2),
                'predicted_marks': round(predicted_marks, 2),
                'confidence': round(confidence, 2),
                'semester_outcome': outcome,
                'trend': trend,
                'risk_factors': risk_factors,
                'recommendations': recommendations,
                'predicted_at': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error predicting performance: {str(e)}")
            return {
                'error': str(e),
                'predicted_cgpa': 0,
                'confidence': 0,
                'semester_outcome': 'UNKNOWN'
            }
    
    def _calculate_trend(self, marks_history: List[float]) -> str:
        """Calculate performance trend"""
        if len(marks_history) < 2:
            return 'STABLE'
        
        # Simple linear regression
        x = np.arange(len(marks_history))
        y = np.array(marks_history)
        
        slope = np.polyfit(x, y, 1)[0]
        
        if slope > 2:
            return 'IMPROVING'
        elif slope < -2:
            return 'DECLINING'
        else:
            return 'STABLE'
    
    def _predict_next_marks(self, marks_history: List[float], trend: str) -> float:
        """Predict marks for next assessment"""
        if not marks_history:
            return 70  # Default
        
        # Weighted average with recent marks having more weight
        weights = np.exp(np.linspace(-1, 0, len(marks_history)))
        weighted_avg = np.average(marks_history, weights=weights)
        
        # Adjust based on trend
        if trend == 'IMPROVING':
            adjustment = 3
        elif trend == 'DECLINING':
            adjustment = -3
        else:
            adjustment = 0
        
        predicted = weighted_avg + adjustment
        return min(100, max(0, predicted))
    
    def _calculate_predicted_cgpa(self, marks_history: List[float], 
                                   predicted_marks: float, 
                                   current_semester: int) -> float:
        """Calculate predicted CGPA"""
        if not marks_history:
            base_cgpa = 7.0
        else:
            # Convert marks to CGPA (assuming 100 marks = 10 CGPA)
            base_cgpa = (sum(marks_history) / len(marks_history)) / 10
        
        # Factor in predicted marks
        predicted_cgpa = ((base_cgpa * current_semester) + (predicted_marks / 10)) / (current_semester + 1)
        
        return min(10, max(0, predicted_cgpa))
    
    def _determine_outcome(self, predicted_cgpa: float, 
                          attendance: float, 
                          assignment_scores: List[float]) -> str:
        """Determine semester outcome category"""
        # Factor in attendance and assignments
        assignment_avg = sum(assignment_scores) / len(assignment_scores) if assignment_scores else 70
        
        # Weighted score
        weighted_score = (
            predicted_cgpa * 0.5 +
            (attendance / 10) * 0.25 +
            (assignment_avg / 10) * 0.25
        )
        
        if weighted_score >= 8.5:
            return 'EXCELLENT'
        elif weighted_score >= 7.0:
            return 'GOOD'
        elif weighted_score >= 5.5:
            return 'AVERAGE'
        else:
            return 'AT_RISK'
    
    def _identify_risk_factors(self, marks_history: List[float], 
                               attendance: float, 
                               assignment_scores: List[float]) -> List[str]:
        """Identify risk factors affecting performance"""
        risks = []
        
        # Low attendance
        if attendance < 60:
            risks.append(f"Low attendance ({attendance}%). Minimum 60% required.")
        elif attendance < 75:
            risks.append(f"Attendance below recommended level ({attendance}%)")
        
        # Declining marks
        if len(marks_history) >= 2:
            recent_avg = sum(marks_history[-3:]) / min(3, len(marks_history[-3:]))
            older_avg = sum(marks_history[:-3]) / max(1, len(marks_history[:-3]))
            
            if recent_avg < older_avg - 5:
                risks.append("Declining performance trend detected")
        
        # Low assignment scores
        if assignment_scores:
            assignment_avg = sum(assignment_scores) / len(assignment_scores)
            if assignment_avg < 60:
                risks.append(f"Poor assignment performance (avg: {assignment_avg:.1f}%)")
        
        # Inconsistent performance
        if len(marks_history) >= 3:
            variance = np.var(marks_history)
            if variance > 100:
                risks.append("Inconsistent performance across subjects")
        
        return risks
    
    def _generate_recommendations(self, risk_factors: List[str], 
                                  marks_history: List[float],
                                  assignment_scores: List[float]) -> List[str]:
        """Generate personalized recommendations"""
        recommendations = []
        
        # Attendance recommendations
        if any('attendance' in risk.lower() for risk in risk_factors):
            recommendations.append("Improve class attendance - aim for at least 75%")
            recommendations.append("Review missed lecture materials with classmates")
        
        # Assignment recommendations
        if any('assignment' in risk.lower() for risk in risk_factors):
            recommendations.append("Start assignments early to avoid last-minute rush")
            recommendations.append("Seek help from professors or teaching assistants")
        
        # Performance trend recommendations
        if any('declining' in risk.lower() for risk in risk_factors):
            recommendations.append("Analyze topics where performance has dropped")
            recommendations.append("Create a structured study schedule")
            recommendations.append("Form study groups with high-performing peers")
        
        # General recommendations
        if not recommendations:
            recommendations.append("Maintain your current study habits")
            recommendations.append("Challenge yourself with additional practice problems")
        
        # Always add these
        recommendations.append("Regularly review and revise course materials")
        recommendations.append("Take mock tests to assess preparation level")
        
        return recommendations[:6]
    
    def _calculate_confidence(self, marks_history: List[float]) -> float:
        """Calculate prediction confidence"""
        if len(marks_history) < 3:
            return 0.6  # Low confidence with limited data
        
        # More data = higher confidence
        data_points = min(len(marks_history), 10)
        base_confidence = 0.5 + (data_points / 20)
        
        # Lower variance = higher confidence
        if len(marks_history) >= 3:
            variance = np.var(marks_history)
            variance_factor = max(0, 1 - (variance / 500))
            base_confidence *= (0.7 + 0.3 * variance_factor)
        
        return min(0.95, base_confidence)
