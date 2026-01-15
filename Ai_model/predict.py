import sys
import json
import joblib
import numpy as np
import os

class TriagePredictor:
    def __init__(self):
        try:
            # Get the directory where this script is located
            script_dir = os.path.dirname(os.path.abspath(__file__))
            
            # Build absolute paths - files are in the SAME directory as this script
            model_path = os.path.join(script_dir, 'triage_model.pkl')
            info_path = os.path.join(script_dir, 'model_info.json')
            
            print(f"Script directory: {script_dir}", file=sys.stderr)
            print(f"Loading model from: {model_path}", file=sys.stderr)
            print(f"Loading info from: {info_path}", file=sys.stderr)
            
            # Check if files exist
            if not os.path.exists(model_path):
                raise FileNotFoundError(f"Model file not found at: {model_path}")
            if not os.path.exists(info_path):
                raise FileNotFoundError(f"Info file not found at: {info_path}")
            
            self.model = joblib.load(model_path)
            with open(info_path, 'r') as f:
                self.info = json.load(f)
                
            print("✅ Model loaded successfully!", file=sys.stderr)
            
        except Exception as e:
            print(f"❌ ERROR loading model: {str(e)}", file=sys.stderr)
            print(json.dumps({'error': f'Failed to load model: {str(e)}'}))
            sys.exit(1)
    
    def predict(self, symptoms):
        """
        Predict triage priority based on symptoms
        """
        try:
            # Extract features in correct order
            features = [
                int(symptoms.get('chest_pain', 0)),
                int(symptoms.get('difficulty_breathing', 0)),
                int(symptoms.get('severe_bleeding', 0)),
                int(symptoms.get('fever_level', 0)),
                int(symptoms.get('pain_level', 0)),
                int(symptoms.get('dizziness', 0)),
                int(symptoms.get('vomiting', 0)),
                int(symptoms.get('age', 30)),
                int(symptoms.get('has_diabetes', 0)),
                int(symptoms.get('has_hypertension', 0))
            ]
            
            # Predict
            prediction = self.model.predict([features])[0]
            probability = self.model.predict_proba([features])[0]
            
            # Map to priority labels
            priority_map = {0: 'RED', 1: 'ORANGE', 2: 'GREEN'}
            priority = priority_map[int(prediction)]
            
            # Get confidence
            confidence = float(max(probability)) * 100
            
            # Generate explanation
            explanation = self._get_explanation(symptoms, priority)
            
            # Estimate wait time
            wait_time = self._estimate_wait_time(priority)
            
            result = {
                'priority': priority,
                'confidence': round(confidence, 2),
                'explanation': explanation,
                'wait_time_estimate': wait_time,
                'probabilities': {
                    'RED': round(float(probability[0]) * 100, 2),
                    'ORANGE': round(float(probability[1]) * 100, 2),
                    'GREEN': round(float(probability[2]) * 100, 2)
                }
            }
            
            return result
            
        except Exception as e:
            return {'error': f'Prediction failed: {str(e)}'}
    
    def _get_explanation(self, symptoms, priority):
        """Generate human-readable explanation"""
        reasons = []
        
        # Critical symptoms
        if symptoms.get('chest_pain') and symptoms.get('difficulty_breathing'):
            reasons.append("Chest pain with difficulty breathing (possible cardiac event)")
        elif symptoms.get('severe_bleeding'):
            reasons.append("Severe bleeding detected")
        elif symptoms.get('difficulty_breathing'):
            reasons.append("Difficulty breathing")
        elif symptoms.get('chest_pain'):
            reasons.append("Chest pain reported")
        
        # Age + fever combination
        if symptoms.get('fever_level', 0) >= 2 and symptoms.get('age', 0) > 60:
            reasons.append("High fever in elderly patient")
        
        # Severe pain
        if symptoms.get('pain_level', 0) >= 8:
            reasons.append("Severe pain (8-10/10)")
        elif symptoms.get('pain_level', 0) >= 6:
            reasons.append("Significant pain (6-7/10)")
        
        # Medical history factors
        if (symptoms.get('has_diabetes') or symptoms.get('has_hypertension')) and \
           (symptoms.get('chest_pain') or symptoms.get('difficulty_breathing')):
            reasons.append("Pre-existing condition with concerning symptoms")
        
        # Default explanations if no specific reasons
        if not reasons:
            if priority == 'RED':
                reasons.append("Critical symptom combination detected by AI")
            elif priority == 'ORANGE':
                reasons.append("Urgent medical attention needed")
            else:
                reasons.append("Stable condition, can wait safely")
        
        return " | ".join(reasons)
    
    def _estimate_wait_time(self, priority):
        """Estimate wait time based on priority"""
        wait_times = {
            'RED': 'Immediate',
            'ORANGE': '30-60 minutes',
            'GREEN': '1-3 hours'
        }
        return wait_times[priority]


if __name__ == '__main__':
    try:
        # Read symptoms from command line argument
        symptoms_json = sys.argv[1]
        symptoms = json.loads(symptoms_json)
        
        # Create predictor and predict
        predictor = TriagePredictor()
        result = predictor.predict(symptoms)
        
        # Output result as JSON
        print(json.dumps(result))
        
    except Exception as e:
        print(json.dumps({'error': str(e)}))
        sys.exit(1)