import logging
from typing import Dict, Any, List
from datetime import datetime

logger = logging.getLogger(__name__)

class PlacementPredictor:
    """AI-powered placement readiness prediction service"""
    
    # Company tiers and their requirements
    COMPANY_TIERS = {
        'Tier 1': {
            'min_cgpa': 8.5,
            'min_aptitude': 80,
            'min_coding': 85,
            'min_communication': 80,
            'companies': ['Google', 'Microsoft', 'Amazon', 'Apple', 'Meta']
        },
        'Tier 2': {
            'min_cgpa': 7.5,
            'min_aptitude': 70,
            'min_coding': 75,
            'min_communication': 70,
            'companies': ['Adobe', 'Oracle', 'IBM', 'Intel', 'Qualcomm']
        },
        'Tier 3': {
            'min_cgpa': 6.5,
            'min_aptitude': 60,
            'min_coding': 65,
            'min_communication': 60,
            'companies': ['TCS', 'Infosys', 'Wipro', 'Cognizant', 'HCL']
        }
    }
    
    def __init__(self):
        pass
    
    def predict(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Predict placement readiness and recommend companies
        """
        try:
            student_id = data.get('student_id')
            aptitude_score = data.get('aptitude_score', 0)
            coding_score = data.get('coding_score', 0)
            communication_score = data.get('communication_score', 0)
            cgpa = data.get('cgpa', 0)
            skills = data.get('skills', [])
            projects = data.get('projects', 0)
            
            # Calculate readiness score
            readiness_score = self._calculate_readiness_score(
                aptitude_score, coding_score, communication_score, cgpa, projects
            )
            
            # Calculate placement probability
            placement_probability = self._calculate_placement_probability(
                readiness_score, skills, projects
            )
            
            # Identify strengths and weaknesses
            strengths, weaknesses = self._analyze_strengths_weaknesses(
                aptitude_score, coding_score, communication_score, cgpa, skills
            )
            
            # Recommend companies
            recommended_companies = self._recommend_companies(
                readiness_score, cgpa, skills
            )
            
            # Generate improvement roadmap
            improvement_roadmap = self._generate_improvement_roadmap(
                weaknesses, readiness_score
            )
            
            # Determine eligible tiers
            eligible_tiers = self._determine_eligible_tiers(
                cgpa, aptitude_score, coding_score, communication_score
            )
            
            return {
                'student_id': student_id,
                'placement_probability': round(placement_probability, 2),
                'readiness_score': round(readiness_score, 2),
                'strengths': strengths,
                'weaknesses': weaknesses,
                'recommended_companies': recommended_companies,
                'improvement_roadmap': improvement_roadmap,
                'eligible_tiers': eligible_tiers,
                'predicted_at': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error predicting placement: {str(e)}")
            return {
                'error': str(e),
                'placement_probability': 0,
                'readiness_score': 0
            }
    
    def _calculate_readiness_score(self, aptitude: float, coding: float, 
                                   communication: float, cgpa: float, 
                                   projects: int) -> float:
        """Calculate overall placement readiness score"""
        # Weighted scoring
        weights = {
            'aptitude': 0.20,
            'coding': 0.30,
            'communication': 0.20,
            'cgpa': 0.20,
            'projects': 0.10
        }
        
        # Normalize CGPA to 0-100 scale
        cgpa_normalized = (cgpa / 10) * 100
        
        # Project score (max 5 projects = 100 points)
        project_score = min(100, projects * 20)
        
        readiness = (
            aptitude * weights['aptitude'] +
            coding * weights['coding'] +
            communication * weights['communication'] +
            cgpa_normalized * weights['cgpa'] +
            project_score * weights['projects']
        )
        
        return min(100, readiness)
    
    def _calculate_placement_probability(self, readiness_score: float, 
                                        skills: List[str], 
                                        projects: int) -> float:
        """Calculate probability of getting placed"""
        # Base probability from readiness score
        base_probability = readiness_score / 100
        
        # Skill bonus
        skill_count = len(skills)
        skill_bonus = min(0.15, skill_count * 0.02)
        
        # Project bonus
        project_bonus = min(0.10, projects * 0.02)
        
        total_probability = base_probability + skill_bonus + project_bonus
        
        return min(0.99, total_probability)
    
    def _analyze_strengths_weaknesses(self, aptitude: float, coding: float,
                                      communication: float, cgpa: float,
                                      skills: List[str]) -> tuple:
        """Identify strengths and weaknesses"""
        strengths = []
        weaknesses = []
        
        # Analyze each area
        scores = {
            'Coding Skills': coding,
            'Aptitude': aptitude,
            'Communication': communication,
            'Academic Performance': (cgpa / 10) * 100
        }
        
        for area, score in scores.items():
            if score >= 80:
                strengths.append(f"Strong {area.lower()} ({score:.0f}%)")
            elif score >= 60:
                pass  # Average, not a strength or weakness
            else:
                weaknesses.append(f"{area} needs improvement ({score:.0f}%)")
        
        # Skills analysis
        if len(skills) >= 5:
            strengths.append(f"Diverse technical skills ({len(skills)} skills)")
        elif len(skills) < 3:
            weaknesses.append("Limited technical skills")
        
        return strengths, weaknesses
    
    def _recommend_companies(self, readiness_score: float, 
                            cgpa: float, 
                            skills: List[str]) -> List[str]:
        """Recommend suitable companies"""
        recommendations = []
        
        # Determine which tier the student qualifies for
        if readiness_score >= 85 and cgpa >= 8.5:
            tier = 'Tier 1'
        elif readiness_score >= 70 and cgpa >= 7.5:
            tier = 'Tier 2'
        else:
            tier = 'Tier 3'
        
        # Get companies from eligible tier and below
        for t in ['Tier 1', 'Tier 2', 'Tier 3']:
            if self.COMPANY_TIERS[t]['min_cgpa'] <= cgpa:
                companies = self.COMPANY_TIERS[t]['companies']
                if t == tier:
                    recommendations.extend(companies[:3])  # Top 3 from main tier
                else:
                    recommendations.extend(companies[:1])  # 1 from other tiers
        
        return recommendations[:5]
    
    def _generate_improvement_roadmap(self, weaknesses: List[str], 
                                     readiness_score: float) -> List[str]:
        """Generate personalized improvement roadmap"""
        roadmap = []
        
        # Immediate actions (0-1 month)
        if readiness_score < 70:
            roadmap.append("Month 1: Focus on fundamentals - revise core subjects")
            roadmap.append("Take diagnostic tests to identify weak areas")
        
        if any('coding' in w.lower() for w in weaknesses):
            roadmap.append("Month 1-2: Practice coding daily on LeetCode/HackerRank")
            roadmap.append("Focus on data structures and algorithms")
        
        if any('aptitude' in w.lower() for w in weaknesses):
            roadmap.append("Month 1-2: Solve aptitude questions daily")
            roadmap.append("Practice quantitative and logical reasoning")
        
        # Medium term (2-3 months)
        if any('communication' in w.lower() for w in weaknesses):
            roadmap.append("Month 2-3: Join communication/Personality development sessions")
            roadmap.append("Practice mock interviews with peers")
        
        roadmap.append("Month 2-3: Build 2-3 quality projects for portfolio")
        roadmap.append("Contribute to open-source projects")
        
        # Long term (3-6 months)
        roadmap.append("Month 3-4: Start company-specific preparation")
        roadmap.append("Solve previous year placement papers")
        roadmap.append("Participate in coding competitions")
        
        if readiness_score >= 80:
            roadmap.append("Month 4-6: Focus on advanced topics and system design")
        
        return roadmap[:8]
    
    def _determine_eligible_tiers(self, cgpa: float, aptitude: float,
                                  coding: float, communication: float) -> List[str]:
        """Determine which company tiers the student is eligible for"""
        eligible = []
        
        for tier, requirements in self.COMPANY_TIERS.items():
            if (cgpa >= requirements['min_cgpa'] and
                aptitude >= requirements['min_aptitude'] and
                coding >= requirements['min_coding'] and
                communication >= requirements['min_communication']):
                eligible.append(tier)
        
        return eligible if eligible else ['Tier 3']
