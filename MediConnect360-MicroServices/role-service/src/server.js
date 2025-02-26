const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('../../shared/database/db.config');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const roleRoutes = require('./routes/role.routes');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/roles', roleRoutes);

// Basic test route
app.get('/', (req, res) => {
  res.send('Welcome to the Role Service');
});

// Server setup
const PORT = process.env.ROLE_SERVICE_PORT || 3003;
app.listen(PORT, () => {
  console.log(`Role Service running on port ${PORT}`);
});