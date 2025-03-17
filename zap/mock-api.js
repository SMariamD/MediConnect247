const express = require('express');
const app = express();
const port = 4010;

// Add JSON parsing middleware
app.use(express.json());

// Add CORS headers for ZAP scanning
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-user-id, x-user-role');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Add authentication middleware to simulate API Gateway authentication
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header missing or invalid' });
  }
  
  // Simulate token validation
  const token = authHeader.split(' ')[1];
  // In a real app, you'd validate the token here
  
  // Add user context to request headers (simulating API Gateway behavior)
  req.headers['x-user-id'] = '67c062af3929e239845f7517';
  req.headers['x-user-role'] = 'Clerk';
  
  next();
};

// Main API Gateway Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to MediConnect-360 API Gateway (Mock)' });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Healthy', 
    services: [
      { name: 'auth-service', status: 'up', port: 4011 },
      { name: 'user-service', status: 'up', port: 4012 },
      { name: 'referral-service', status: 'up', port: 4013 },
      { name: 'patient-service', status: 'up', port: 4014 }
    ]
  });
});

// Auth Service Routes (normally on port 4011)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (email === 'clerk@mediconnect.com' && password === 'password') {
    res.json({ 
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2N2MwNjJhZjM5MjllMjM5ODQ1Zjc1MTciLCJlbWFpbCI6ImNsZXJrQG1lZGljb25uZWN0LmNvbSIsInJvbGUiOiJDbGVyayIsImlhdCI6MTc0MDY5NDIxMCwiZXhwIjoxNzQwNjk3ODEwfQ.example-signature',
      user: {
        id: '67c062af3929e239845f7517',
        email: 'clerk@mediconnect.com',
        role: 'Clerk'
      }
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.post('/api/auth/logout', authenticate, (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

app.post('/api/auth/refresh', (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    res.json({ 
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2N2MwNjJhZjM5MjllMjM5ODQ1Zjc1MTciLCJlbWFpbCI6ImNsZXJrQG1lZGljb25uZWN0LmNvbSIsInJvbGUiOiJDbGVyayIsImlhdCI6MTc0MDY5NDIxMCwiZXhwIjoxNzQwNjk3ODEwfQ.refreshed-signature'
    });
  } else {
    res.status(400).json({ error: 'Refresh token required' });
  }
});

// User Service Routes (normally on port 4012)
app.get('/api/users', authenticate, (req, res) => {
  res.json({
    users: [
      { id: '1', name: 'John Smith', email: 'john@mediconnect.com', role: 'Doctor' },
      { id: '2', name: 'Sarah Jones', email: 'sarah@mediconnect.com', role: 'Nurse' },
      { id: '3', name: 'Mike Clerk', email: 'clerk@mediconnect.com', role: 'Clerk' }
    ]
  });
});

// Patient Service Routes (normally on port 4014)
app.get('/api/patients', authenticate, (req, res) => {
  res.json({
    patients: [
      { id: '1', name: 'John Doe', age: 45, condition: 'Hypertension', referralStatus: 'Pending' },
      { id: '2', name: 'Jane Smith', age: 32, condition: 'Diabetes', referralStatus: 'Approved' },
      { id: '3', name: 'Robert Johnson', age: 67, condition: 'Arthritis', referralStatus: 'Completed' }
    ]
  });
});

app.get('/api/patients/:id', authenticate, (req, res) => {
  const patientId = req.params.id;
  res.json({
    id: patientId,
    name: patientId === '1' ? 'John Doe' : 'Jane Smith',
    age: patientId === '1' ? 45 : 32,
    condition: patientId === '1' ? 'Hypertension' : 'Diabetes',
    referralStatus: patientId === '1' ? 'Pending' : 'Approved',
    treatments: [
      { id: '101', name: 'Medication Review', date: '2025-02-15' },
      { id: '102', name: 'Therapy Session', date: '2025-03-01' }
    ]
  });
});

// Referral Service Routes (normally on port 4013)
app.get('/api/referrals', authenticate, (req, res) => {
  res.json({
    referrals: [
      { id: '101', patientId: '1', status: 'Pending', specialistType: 'Cardiologist' },
      { id: '102', patientId: '2', status: 'Approved', specialistType: 'Endocrinologist' }
    ]
  });
});

app.post('/api/referrals', authenticate, (req, res) => {
  const { patientId, specialistType, urgency } = req.body;
  if (!patientId || !specialistType) {
    return res.status(400).json({ error: 'Patient ID and specialist type are required' });
  }
  
  res.status(201).json({
    id: '103',
    patientId,
    specialistType,
    urgency: urgency || 'Normal',
    status: 'Pending',
    createdAt: new Date().toISOString()
  });
});

// API that might be vulnerable (for demonstration purposes)
app.get('/api/patients/search', (req, res) => {
  const query = req.query.name;
  res.json({
    patients: [
      { id: '1', name: 'John Doe', age: 45 }
    ],
    query: query  // Potentially vulnerable to XSS
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Mock API Gateway listening on port ${port}`);
});
