const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('../../shared/database/db.config'); // Import the shared DB config

// Load environment variables from the .env file located in the root folder
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

console.log("MONGODB_URI:", process.env.MONGODB_URI); // Debugging: Check if the .env variables are loaded

const userRoutes = require('./routes/user.routes');

const app = express();
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/users', userRoutes);

// Basic test route
app.get('/', (req, res) => {
  res.send('Welcome to the User Service');
});

const PORT = process.env.USER_SERVICE_PORT || 3002; // Using USER_SERVICE_PORT from .env
app.listen(PORT, () => {
  console.log(`User Service running on port ${PORT}`);
});
