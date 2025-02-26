const express = require('express');
const axios = require('axios');
const userRoutes = require('./routes/user.routes');
const authRoutes = require('./routes/auth.routes');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Define routes for the API Gateway
app.use('/api/users', userRoutes); // User service route
app.use('/api/auth', authRoutes); // Auth service route

// A catch-all route to forward requests to the appropriate service (optional)
app.all('*', async (req, res) => {
  try {
    const serviceResponse = await axios({
      method: req.method,
      url: `http://auth-service:3001${req.originalUrl}`, // Dynamically forwarding to auth-service
      data: req.body,
      headers: req.headers,
    });
    res.status(serviceResponse.status).json(serviceResponse.data);
  } catch (error) {
    console.error("Error forwarding request to service:", error);
    res.status(500).json({ message: 'Service unreachable or error occurred' });
  }
});

app.listen(port, () => {
  console.log(`API Gateway is running on port ${port}`);
});
