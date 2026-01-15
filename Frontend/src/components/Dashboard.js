import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function Dashboard() {
    const [patients, setPatients] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        waiting: 0,
        by_priority: { red: 0, orange: 0, green: 0 }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
        // Refresh every 3 seconds
        const interval = setInterval(fetchData, 3000);
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const [patientsRes, statsRes] = await Promise.all([
                axios.get('http://localhost:5000/api/patients'),
                axios.get('http://localhost:5000/api/stats')
            ]);
            
            setPatients(patientsRes.data);
            setStats(statsRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const callPatient = async (id) => {
        try {
            await axios.patch(`http://localhost:5000/api/patients/${id}/status`, {
                status: 'in_treatment'
            });
            fetchData();
        } catch (error) {
            console.error('Error calling patient:', error);
        }
    };

    const resetData = async () => {
        if (window.confirm('Reset all patient data? This cannot be undone.')) {
            try {
                await axios.post('http://localhost:5000/api/reset');
                fetchData();
            } catch (error) {
                console.error('Error resetting data:', error);
            }
        }
    };

    const priorityOrder = { 'RED': 0, 'ORANGE': 1, 'GREEN': 2 };
    const sortedPatients = [...patients].sort((a, b) => 
        priorityOrder[a.priority] - priorityOrder[b.priority]
    );

    const getPriorityIcon = (priority) => {
        const icons = { 'RED': '🔴', 'ORANGE': '🟠', 'GREEN': '🟢' };
        return icons[priority];
    };

    if (loading) {
        return (
            <div className="dashboard loading">
                <div className="spinner">⏳ Loading dashboard...</div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div className="header-left">
                    <h1>🏥 Emergency Room Dashboard</h1>
                    <p className="subtitle">Real-time patient triage powered by AI</p>
                </div>
                <div className="header-right">
                    <button className="refresh-btn" onClick={fetchData}>
                        🔄 Refresh
                    </button>
                    <button className="reset-btn" onClick={resetData}>
                        🗑️ Reset Data
                    </button>
                    <a href="/" className="patient-link">
                        ➕ New Patient
                    </a>
                </div>
            </div>

            <div className="stats-container">
                <div className="stat-card total">
                    <div className="stat-icon">👥</div>
                    <div className="stat-info">
                        <div className="stat-number">{stats.waiting}</div>
                        <div className="stat-label">Waiting</div>
                    </div>
                </div>
                
                <div className="stat-card red">
                    <div className="stat-icon">🔴</div>
                    <div className="stat-info">
                        <div className="stat-number">{stats.by_priority.red}</div>
                        <div className="stat-label">Critical</div>
                    </div>
                </div>
                
                <div className="stat-card orange">
                    <div className="stat-icon">🟠</div>
                    <div className="stat-info">
                        <div className="stat-number">{stats.by_priority.orange}</div>
                        <div className="stat-label">Urgent</div>
                    </div>
                </div>
                
                <div className="stat-card green">
                    <div className="stat-icon">🟢</div>
                    <div className="stat-info">
                        <div className="stat-number">{stats.by_priority.green}</div>
                        <div className="stat-label">Stable</div>
                    </div>
                </div>
            </div>

            <div className="patients-section">
                <h2>📋 Patient Queue</h2>
                
                {sortedPatients.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📭</div>
                        <h3>No patients waiting</h3>
                        <p>The queue is empty. New patients will appear here automatically.</p>
                    </div>
                ) : (
                    <div className="patient-list">
                        {sortedPatients.map((patient) => (
                            <div key={patient.id} className={`patient-card priority-${patient.priority.toLowerCase()}`}>
                                <div className="patient-header">
                                    <div className="patient-priority">
                                        <span className="priority-icon">{getPriorityIcon(patient.priority)}</span>
                                        <span className="priority-label">{patient.priority}</span>
                                    </div>
                                    <div className="patient-number">#{patient.ticketNumber}</div>
                                </div>
                                
                                <div className="patient-body">
                                    <div className="patient-main-info">
                                        <h3>{patient.name}</h3>
                                        <p className="patient-meta">
                                            Age: {patient.age} | {patient.gender} | 
                                            Arrived: {new Date(patient.timestamp).toLocaleTimeString()}
                                        </p>
                                    </div>
                                    
                                    <div className="patient-symptoms">
                                        <div className="symptom-label">
                                            <strong>Assessment:</strong>
                                        </div>
                                        <div className="symptom-value">
                                            {patient.explanation}
                                        </div>
                                    </div>
                                    
                                    <div className="patient-details">
                                        <div className="detail-item">
                                            <span className="detail-label">Wait Time:</span>
                                            <span className="detail-value">{patient.waitTimeEstimate}</span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">AI Confidence:</span>
                                            <span className="detail-value">{patient.confidence}%</span>
                                        </div>
                                    </div>
                                    
                                    <div className="ai-probabilities">
                                        <div className="prob-bar">
                                            <span className="prob-label">🔴 {patient.probabilities.RED}%</span>
                                            <div className="prob-fill" style={{width: `${patient.probabilities.RED}%`, background: '#eb3941'}}></div>
                                        </div>
                                        <div className="prob-bar">
                                            <span className="prob-label">🟠 {patient.probabilities.ORANGE}%</span>
                                            <div className="prob-fill" style={{width: `${patient.probabilities.ORANGE}%`, background: '#f39c12'}}></div>
                                        </div>
                                        <div className="prob-bar">
                                            <span className="prob-label">🟢 {patient.probabilities.GREEN}%</span>
                                            <div className="prob-fill" style={{width: `${patient.probabilities.GREEN}%`, background: '#27ae60'}}></div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="patient-actions">
                                    <button 
                                        className="call-btn"
                                        onClick={() => callPatient(patient.id)}
                                    >
                                        📢 Call Patient
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;