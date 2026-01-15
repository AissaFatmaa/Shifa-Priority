const axios = require('axios');

// Install axios first: npm install axios

async function testTriage() {
    try {
        // Test Case 1: Critical patient
        console.log('\n🚨 Testing CRITICAL patient...');
        const response1 = await axios.post('http://localhost:5000/api/triage', {
            patientInfo: {
                name: 'Ahmed Ben Ali',
                age: 65,
                gender: 'male'
            },
            symptoms: {
                chest_pain: 1,
                difficulty_breathing: 1,
                severe_bleeding: 0,
                fever_level: 0,
                pain_level: 9,
                dizziness: 1,
                vomiting: 0,
                age: 65,
                has_diabetes: 1,
                has_hypertension: 1
            }
        });
        
        console.log('✅ Result:', response1.data.ticket);
        console.log('Priority:', response1.data.ticket.priority);
        console.log('Confidence:', response1.data.ticket.confidence + '%');
        console.log('Explanation:', response1.data.ticket.explanation);
        
        // Test Case 2: Stable patient
        console.log('\n✅ Testing STABLE patient...');
        const response2 = await axios.post('http://localhost:5000/api/triage', {
            patientInfo: {
                name: 'Fatma Mansouri',
                age: 28,
                gender: 'female'
            },
            symptoms: {
                chest_pain: 0,
                difficulty_breathing: 0,
                severe_bleeding: 0,
                fever_level: 0,
                pain_level: 3,
                dizziness: 0,
                vomiting: 0,
                age: 28,
                has_diabetes: 0,
                has_hypertension: 0
            }
        });
        
        console.log('✅ Result:', response2.data.ticket);
        console.log('Priority:', response2.data.ticket.priority);
        
        // Get all patients
        console.log('\n📊 Getting all patients...');
        const patientsResponse = await axios.get('http://localhost:5000/api/patients');
        console.log('Total waiting patients:', patientsResponse.data.length);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.response) {
            console.error('Response:', error.response.data);
        }
    }
}

testTriage();