const express = require('express');
const app = express();
const port = 4010;

// Add JSON parsing middleware
app.use(express.json());

// Add some basic endpoints for ZAP to scan
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to MediConnect-360 API Gateway (Mock)' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'Healthy', services: ['auth', 'patient', 'treatment'] });
});

app.post('/api/login', (req, res) => {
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

app.get('/api/patients', (req, res) => {
  // Check for authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header missing or invalid' });
  }
  
  res.json({
    patients: [
      { id: '1', name: 'John Doe', age: 45, condition: 'Hypertension' },
      { id: '2', name: 'Jane Smith', age: 32, condition: 'Diabetes' }
    ]
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Mock API Gateway listening on port ${port}`);
});
