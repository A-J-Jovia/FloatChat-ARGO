from flask import Flask, request, jsonify
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy"})

@app.route('/api/evaluate-assignment', methods=['POST'])
def evaluate_assignment():
    data = request.json
    score = random.randint(70, 95)
    return jsonify({
        "score": score,
        "feedback": "Good work! Content is relevant.",
        "grammarScore": random.randint(80, 100),
        "relevanceScore": random.randint(75, 95)
    })

@app.route('/api/predict-performance', methods=['POST'])
def predict_performance():
    return jsonify({
        "predictedCGPA": round(random.uniform(7.5, 9.5), 2),
        "outcome": "Good",
        "recommendations": ["Focus on weak subjects", "Improve attendance"]
    })

@app.route('/api/analyze-resume', methods=['POST'])
def analyze_resume():
    return jsonify({
        "atsScore": random.randint(70, 95),
        "missingSkills": ["Docker", "AWS"],
        "suggestions": ["Add more projects", "Improve formatting"]
    })

@app.route('/api/predict-placement', methods=['POST'])
def predict_placement():
    return jsonify({
        "placementProbability": random.randint(60, 90),
        "readinessLevel": "High",
        "improvementAreas": ["Communication", "DSA"]
    })

if __name__ == '__main__':
    print("AI Service running on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
