const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('../../shared/database/db.config'); // Import the shared DB config
const userRoutes = require('./routes/user.routes');

dotenv.config(); // Initialize dotenv to load environment variables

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

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`User Service running on port ${PORT}`);
});
