const express=require("express");
const  cors=require("cors");
const connectDB=require('./config/db_connect');
const app = express();
require('dotenv').config();

//claude
// const bodyParser = require('body-parser');
const { spawn } = require('child_process');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

// connect to DB
connectDB();


// routes
// app.use(bodyParser.json());
app.use(express.json());
app.use(cors());
app.use("/user",require("./routes/user"))
//API python
// In-memory storage for demo
let patients = [];
let ticketCounter = 1;

// Call Python AI model
function predictPriority(symptoms) {
    return new Promise((resolve, reject) => {
        const pythonScript = path.join(__dirname, '../ai_model/predict.py');
        const symptomsJson = JSON.stringify(symptoms);
        
        const python = spawn('python', [pythonScript, symptomsJson]);
        
        let dataString = '';
        let errorString = '';
        
        python.stdout.on('data', (data) => {
            dataString += data.toString();
        });
        
        python.stderr.on('data', (data) => {
            errorString += data.toString();
        });
        
        python.on('close', (code) => {
            if (code === 0) {
                try {
                    const result = JSON.parse(dataString);
                    if (result.error) {
                        reject(new Error(result.error));
                    } else {
                        resolve(result);
                    }
                } catch (e) {
                    reject(new Error('Failed to parse AI response: ' + dataString));
                }
            } else {
                reject(new Error('AI prediction failed: ' + errorString));
            }
        });
    });
}

// API Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        message: 'Shifa Priority API is running',
        patients_count: patients.length 
    });
});

// Submit patient symptoms and get triage
app.post('/api/triage', async (req, res) => {
    try {
        const { patientInfo, symptoms } = req.body;
        
        // Validate input
        if (!patientInfo || !patientInfo.name || !patientInfo.age) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required patient information' 
            });
        }
        
        console.log('Received triage request:', { patientInfo, symptoms });
        
        // Call AI model
        const prediction = await predictPriority(symptoms);
        
        console.log('AI prediction:', prediction);
        
        // Create patient record
        const patient = {
            id: uuidv4(),
            ticketNumber: ticketCounter++,
            name: patientInfo.name,
            age: parseInt(patientInfo.age),
            gender: patientInfo.gender || 'Not specified',
            symptoms: symptoms,
            priority: prediction.priority,
            confidence: prediction.confidence,
            explanation: prediction.explanation,
            waitTimeEstimate: prediction.wait_time_estimate,
            probabilities: prediction.probabilities,
            timestamp: new Date().toISOString(),
            status: 'waiting'
        };
        
        patients.push(patient);
        
        // Sort patients by priority (RED first, then ORANGE, then GREEN)
        patients.sort((a, b) => {
            const priorityOrder = { 'RED': 0, 'ORANGE': 1, 'GREEN': 2 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });
        
        console.log('Patient added successfully:', patient.id);
        
        res.json({
            success: true,
            ticket: patient
        });
        
    } catch (error) {
        console.error('Error in /api/triage:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Get all patients for dashboard
app.get('/api/patients', (req, res) => {
    // Return only waiting patients, sorted by priority
    const waitingPatients = patients.filter(p => p.status === 'waiting');
    res.json(waitingPatients);
});

// Get all patients including treated (for stats)
app.get('/api/patients/all', (req, res) => {
    res.json(patients);
});

// Get patient by ID
app.get('/api/patients/:id', (req, res) => {
    const patient = patients.find(p => p.id === req.params.id);
    if (patient) {
        res.json(patient);
    } else {
        res.status(404).json({ error: 'Patient not found' });
    }
});

// Update patient status
app.patch('/api/patients/:id/status', (req, res) => {
    const patient = patients.find(p => p.id === req.params.id);
    if (patient) {
        patient.status = req.body.status;
        if (req.body.status === 'in_treatment') {
            patient.treatmentStartTime = new Date().toISOString();
        }
        console.log(`Patient ${patient.id} status updated to: ${req.body.status}`);
        res.json(patient);
    } else {
        res.status(404).json({ error: 'Patient not found' });
    }
});

// Get statistics
app.get('/api/stats', (req, res) => {
    const stats = {
        total: patients.length,
        waiting: patients.filter(p => p.status === 'waiting').length,
        in_treatment: patients.filter(p => p.status === 'in_treatment').length,
        completed: patients.filter(p => p.status === 'completed').length,
        by_priority: {
            red: patients.filter(p => p.priority === 'RED' && p.status === 'waiting').length,
            orange: patients.filter(p => p.priority === 'ORANGE' && p.status === 'waiting').length,
            green: patients.filter(p => p.priority === 'GREEN' && p.status === 'waiting').length
        }
    };
    res.json(stats);
});

// Reset all data (for testing)
app.post('/api/reset', (req, res) => {
    patients = [];
    ticketCounter = 1;
    console.log('All data reset');
    res.json({ success: true, message: 'All data reset' });
});
//server
const PORT=process.env.PORT;
app.listen(PORT, () => {
    console.log(`🚀 Shifa Priority Backend running on port ${PORT}`);
    console.log(`📊 API endpoints:`);
    console.log(`   GET  http://localhost:${PORT}/api/health`);
    console.log(`   POST http://localhost:${PORT}/api/triage`);
    console.log(`   GET  http://localhost:${PORT}/api/patients`);
    console.log(`   GET  http://localhost:${PORT}/api/stats`);
});