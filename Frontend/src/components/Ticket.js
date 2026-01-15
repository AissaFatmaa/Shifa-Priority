import React from 'react';
import './Ticket.css';

function Ticket({ patient, onNewPatient }) {
    const priorityColors = {
        RED: '#eb3941',
        ORANGE: '#f39c12',
        GREEN: '#27ae60'
    };

    const priorityEmojis = {
        RED: '🔴',
        ORANGE: '🟠',
        GREEN: '🟢'
    };

    return (
        <div className="ticket-container">
            <div className="ticket-wrapper">
                <h1 className="ticket-title">Your Ticket</h1>
                
                <div className="ticket" style={{borderColor: priorityColors[patient.priority]}}>
                    <div className="ticket-header" style={{background: priorityColors[patient.priority]}}>
                        <div className="priority-badge">
                            <span className="priority-emoji">{priorityEmojis[patient.priority]}</span>
                            <span className="priority-text">{patient.priority} PRIORITY</span>
                        </div>
                    </div>
                    
                    <div className="ticket-body">
                        <div className="ticket-number">#{patient.ticketNumber}</div>
                        
                        <div className="patient-info">
                            <h2>{patient.name}</h2>
                            <p>Age: {patient.age} | {patient.gender}</p>
                        </div>
                        
                        <div className="info-box">
                            <div className="info-label">Classification Reason:</div>
                            <div className="info-value">{patient.explanation}</div>
                        </div>
                        
                        <div className="info-box">
                            <div className="info-label">Estimated Wait Time:</div>
                            <div className="info-value wait-time">{patient.waitTimeEstimate}</div>
                        </div>
                        
                        <div className="confidence-bar">
                            <div className="confidence-label">
                                AI Confidence: {patient.confidence}%
                            </div>
                            <div className="progress-bar">
                                <div 
                                    className="progress-fill" 
                                    style={{
                                        width: `${patient.confidence}%`,
                                        background: priorityColors[patient.priority]
                                    }}
                                ></div>
                            </div>
                        </div>
                        
                        <div className="probabilities">
                            <div className="prob-item">
                                <span>🔴 RED: {patient.probabilities.RED}%</span>
                            </div>
                            <div className="prob-item">
                                <span>🟠 ORANGE: {patient.probabilities.ORANGE}%</span>
                            </div>
                            <div className="prob-item">
                                <span>🟢 GREEN: {patient.probabilities.GREEN}%</span>
                            </div>
                        </div>
                        
                        <div className="instructions">
                            <p>📱 You will receive an SMS notification when your turn is near</p>
                            <p>Please stay nearby and listen for your number</p>
                        </div>
                    </div>
                </div>
                
                <button className="new-patient-btn" onClick={onNewPatient}>
                    ➕ Register New Patient
                </button>
                
                <a href="/dashboard" className="dashboard-link">
                    📊 View Staff Dashboard
                </a>
            </div>
        </div>
    );
}

export default Ticket;