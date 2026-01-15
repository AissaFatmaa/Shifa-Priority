import React, { useState } from 'react';
import axios from 'axios';
import './PatientInput.css';

const symptoms = [
    { id: 'chest_pain', icon: '💔', label: 'Chest Pain', value: 1 },
    { id: 'difficulty_breathing', icon: '😮‍💨', label: 'Difficulty Breathing', value: 1 },
    { id: 'severe_bleeding', icon: '🩸', label: 'Severe Bleeding', value: 1 },
    { id: 'dizziness', icon: '😵', label: 'Dizziness', value: 1 },
    { id: 'vomiting', icon: '🤮', label: 'Vomiting', value: 1 },
    { id: 'headache', icon: '🤕', label: 'Headache', value: 0 },
];

// Body parts coordinates for front and back views
// The image shows front view on left (0-200) and back view on right (200-400)
const bodyParts = [
    // Front view - Head
    { id: 'head_front', cx: 100, cy: 55, r: 30, label: 'Head' },
    // Front view - Chest
    { id: 'chest', cx: 100, cy: 130, r: 40, label: 'Chest' },
    // Front view - Abdomen
    { id: 'abdomen', cx: 100, cy: 200, r: 35, label: 'Abdomen' },
    // Front view - Shoulders
    { id: 'left_shoulder', cx: 65, cy: 110, r: 22, label: 'Left Shoulder' },
    { id: 'right_shoulder', cx: 135, cy: 110, r: 22, label: 'Right Shoulder' },
    // Front view - Arms
    { id: 'left_arm', cx: 45, cy: 170, r: 20, label: 'Left Arm' },
    { id: 'right_arm', cx: 155, cy: 170, r: 20, label: 'Right Arm' },
    // Front view - Legs
    { id: 'left_leg', cx: 80, cy: 330, r: 28, label: 'Left Leg' },
    { id: 'right_leg', cx: 120, cy: 330, r: 28, label: 'Right Leg' },
    
    // Back view - Head
    { id: 'head_back', cx: 300, cy: 55, r: 30, label: 'Head (Back)' },
    // Back view - Upper Back
    { id: 'upper_back', cx: 300, cy: 130, r: 40, label: 'Upper Back' },
    // Back view - Lower Back
    { id: 'lower_back', cx: 300, cy: 200, r: 35, label: 'Lower Back' },
    // Back view - Shoulders
    { id: 'left_shoulder_back', cx: 265, cy: 110, r: 22, label: 'Left Shoulder (Back)' },
    { id: 'right_shoulder_back', cx: 335, cy: 110, r: 22, label: 'Right Shoulder (Back)' },
    // Back view - Arms
    { id: 'left_arm_back', cx: 245, cy: 170, r: 20, label: 'Left Arm (Back)' },
    { id: 'right_arm_back', cx: 355, cy: 170, r: 20, label: 'Right Arm (Back)' },
    // Back view - Legs
    { id: 'left_leg_back', cx: 280, cy: 330, r: 28, label: 'Left Leg (Back)' },
    { id: 'right_leg_back', cx: 320, cy: 330, r: 28, label: 'Right Leg (Back)' },
];

function PatientInput({ onComplete }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    
    const [patientInfo, setPatientInfo] = useState({
        name: '',
        age: '',
        gender: 'male'
    });
    
    const [selectedSymptoms, setSelectedSymptoms] = useState({
        chest_pain: 0,
        difficulty_breathing: 0,
        severe_bleeding: 0,
        dizziness: 0,
        vomiting: 0
    });
    
    const [painAreas, setPainAreas] = useState([]);
    const [feverLevel, setFeverLevel] = useState(0);
    const [painLevel, setPainLevel] = useState(0);
    
    const [medicalHistory, setMedicalHistory] = useState({
        has_diabetes: 0,
        has_hypertension: 0
    });

    const toggleSymptom = (symptomId) => {
        setSelectedSymptoms(prev => ({
            ...prev,
            [symptomId]: prev[symptomId] === 0 ? 1 : 0
        }));
    };

    const togglePainArea = (areaId) => {
        setPainAreas(prev => {
            if (prev.includes(areaId)) {
                return prev.filter(id => id !== areaId);
            } else {
                return [...prev, areaId];
            }
        });
    };

    const clearPainAreas = () => {
        setPainAreas([]);
    };

    const handleSubmit = async () => {
        if (!patientInfo.name || !patientInfo.age) {
            alert('Please enter name and age');
            return;
        }

        setLoading(true);

        try {
            const data = {
                patientInfo,
                symptoms: {
                    ...selectedSymptoms,
                    fever_level: feverLevel,
                    pain_level: painLevel,
                    age: parseInt(patientInfo.age),
                    has_diabetes: medicalHistory.has_diabetes,
                    has_hypertension: medicalHistory.has_hypertension,
                    pain_areas: painAreas.join(', ')
                }
            };

            console.log('Submitting:', data);

            const response = await axios.post('http://localhost:5000/api/triage', data);
            
            console.log('Response:', response.data);
            
            if (response.data.success) {
                onComplete(response.data.ticket);
            } else {
                alert('Error: ' + response.data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to submit. Please try again. ' + (error.response?.data?.error || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="symptom-input">
            <div className="header">
                <img  src='/images/logo_white.png' style={{width:"250px", marginLeft:"-25px"}}/>
                <p>AI-Powered Emergency Triage System</p>
            </div>

            {step === 1 && (
                <div className="step">
                    <h2>📋 Patient Information</h2>
                    <div className="form-group">
                        <label>Full Name *</label>
                        <input
                            type="text"
                            placeholder="Enter patient name"
                            value={patientInfo.name}
                            onChange={(e) => setPatientInfo({...patientInfo, name: e.target.value})}
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Age *</label>
                        <input
                            type="number"
                            placeholder="Enter age"
                            value={patientInfo.age}
                            onChange={(e) => setPatientInfo({...patientInfo, age: e.target.value})}
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Gender</label>
                        <div className="gender-options">
                            <button 
                                className={patientInfo.gender === 'male' ? 'active' : ''}
                                onClick={() => setPatientInfo({...patientInfo, gender: 'male'})}
                            >
                                Male
                            </button>
                            <button 
                                className={patientInfo.gender === 'female' ? 'active' : ''}
                                onClick={() => setPatientInfo({...patientInfo, gender: 'female'})}
                            >
                                Female
                            </button>
                        </div>
                    </div>
                    
                    <button className="next-btn" onClick={() => setStep(2)}>
                        Next →
                    </button>
                </div>
            )}

            {step === 2 && (
                <div className="step">
                    <h2>🩺 Select Your Symptoms</h2>
                    <p className="instruction">Tap on all symptoms you are experiencing</p>
                    
                    <div className="symptom-grid">
                        {symptoms.map(symptom => (
                            <div
                                key={symptom.id}
                                className={`symptom-card ${selectedSymptoms[symptom.id] === 1 ? 'selected' : ''}`}
                                onClick={() => toggleSymptom(symptom.id)}
                            >
                                <div className="icon">{symptom.icon}</div>
                                <div className="label">{symptom.label}</div>
                                {selectedSymptoms[symptom.id] === 1 && <div className="checkmark">✓</div>}
                            </div>
                        ))}
                    </div>
                    
                    <div className="navigation">
                        <button className="back-btn" onClick={() => setStep(1)}>
                            ← Back
                        </button>
                        <button className="next-btn" onClick={() => setStep(3)}>
                            Next →
                        </button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="step body-diagram-step">
                    <h2>🎯 Where Does It Hurt?</h2>
                    <p className="instruction">Tap on the body areas where you feel pain</p>
                    
                    <div className="body-diagram-container">
                        <div className="body-diagram-wrapper">
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                                <img 
                                    src="https://i.pinimg.com/736x/30/ab/8c/30ab8c6f362bdeab3ef90dd03c5d4252.jpg" 
                                    alt="Human Body Diagram"
                                    style={{ 
                                        width: '100%', 
                                        maxWidth: '400px', 
                                        height: 'auto',
                                        display: 'block'
                                    }}
                                />
                                <svg 
                                    viewBox="0 0 400 500" 
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        pointerEvents: 'none'
                                    }}
                                >
                                    {/* Clickable pain areas */}
                                    {bodyParts.map(part => (
                                        <g key={part.id} style={{ pointerEvents: 'auto' }}>
                                            <circle
                                                cx={part.cx}
                                                cy={part.cy}
                                                r={part.r}
                                                className={`pain-area ${painAreas.includes(part.id) ? 'selected' : ''}`}
                                                onClick={() => togglePainArea(part.id)}
                                                style={{ cursor: 'pointer' }}
                                            />
                                            {painAreas.includes(part.id) && (
                                                <>
                                                    <circle
                                                        cx={part.cx}
                                                        cy={part.cy}
                                                        r={part.r}
                                                        className="pain-circle"
                                                    />
                                                    <text
                                                        x={part.cx}
                                                        y={part.cy + 5}
                                                        textAnchor="middle"
                                                        fill="white"
                                                        fontSize="20"
                                                        fontWeight="bold"
                                                    >
                                                        ✓
                                                    </text>
                                                </>
                                            )}
                                        </g>
                                    ))}
                                </svg>
                            </div>
                            
                            <div className="body-diagram-legend">
                                <p className="legend-title">Selected Pain Areas:</p>
                                {painAreas.length === 0 ? (
                                    <p className="no-selection">No areas selected</p>
                                ) : (
                                    <div className="selected-areas">
                                        {painAreas.map(areaId => {
                                            const part = bodyParts.find(p => p.id === areaId);
                                            return (
                                                <span key={areaId} className="selected-area-tag">
                                                    {part.label}
                                                    <button onClick={() => togglePainArea(areaId)}>×</button>
                                                </span>
                                            );
                                        })}
                                    </div>
                                )}
                                <button className="clear-btn" onClick={clearPainAreas}>
                                    Clear All
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div className="navigation">
                        <button className="back-btn" onClick={() => setStep(2)}>
                            ← Back
                        </button>
                        <button className="next-btn" onClick={() => setStep(4)}>
                            Next →
                        </button>
                    </div>
                </div>
            )}

            {step === 4 && (
                <div className="step">
                    <h2>📊 Additional Information</h2>
                    
                    <div className="slider-section">
                        <label>
                            Pain Intensity: 
                            <span className="value">{painLevel}/10</span>
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="10"
                            value={painLevel}
                            onChange={(e) => setPainLevel(parseInt(e.target.value))}
                        />
                        <div className="range-labels">
                            <span>No Pain</span>
                            <span>Mild</span>
                            <span>Moderate</span>
                            <span>Severe</span>
                        </div>
                    </div>

                    <div className="slider-section">
                        <label>
                            Fever Level: 
                            <span className="value">
                                {feverLevel === 0 ? '❄️ None' : feverLevel === 1 ? '🌡️ Low' : '🔥 High'}
                            </span>
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="2"
                            value={feverLevel}
                            onChange={(e) => setFeverLevel(parseInt(e.target.value))}
                        />
                        <div className="range-labels">
                            <span>None</span>
                            <span>Low</span>
                            <span>High</span>
                        </div>
                    </div>

                    <div className="checkbox-section">
                        <h3>Medical History</h3>
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={medicalHistory.has_diabetes === 1}
                                onChange={(e) => setMedicalHistory({
                                    ...medicalHistory, 
                                    has_diabetes: e.target.checked ? 1 : 0
                                })}
                            />
                            <span>Diabetes</span>
                        </label>
                        
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={medicalHistory.has_hypertension === 1}
                                onChange={(e) => setMedicalHistory({
                                    ...medicalHistory, 
                                    has_hypertension: e.target.checked ? 1 : 0
                                })}
                            />
                            <span>Hypertension (High Blood Pressure)</span>
                        </label>
                    </div>

                    <div className="navigation">
                        <button className="back-btn" onClick={() => setStep(3)}>
                            ← Back
                        </button>
                        <button 
                            className="submit-btn" 
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? '⏳ Processing...' : '✓ Submit & Get Ticket'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PatientInput;