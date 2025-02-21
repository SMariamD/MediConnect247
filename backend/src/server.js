const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const userRoutes = require("./routes/user.routes");
const patientRoutes = require("./routes/patient.routes");
const admissionRoutes = require("./routes/admission.routes");
const referralRoutes = require("./routes/referral.routes");
const labRegistrationRoutes = require("./routes/labRegistration.routes");
const diagnosticResultsRoutes = require("./routes/diagnosticResults.routes");
const roleRoutes = require("./routes/role.routes");
const treatmentRoutes = require('./routes/treatment.routes');
const dischargeSummaryRoutes = require('./routes/dischargeSummary.routes');
const servicesRoutes = require('./routes/services.routes');

// Swagger
const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

dotenv.config(); // Initialize dotenv to load environment variables

const app = express();

// Middleware to parse incoming JSON data
app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.error("MongoDB Connection Error:", err);
  });

  // Swagger Setup
  const swaggerOptions = {
    swaggerDefinition: {
      openapi: "3.0.0",
      info: {
        title: "MedicoPlus Backend API",
        version: "1.0.0",
        description: "API documentation for the MedicoPlus Backend system.",
      },
      servers: [
        {
          url: "http://localhost:5000/api",
        },
      ],
    },
    apis: ["./routes/*.js"],  // Ensure the path to your route files is correct
  };

const swaggerDocs = swaggerJSDoc(swaggerOptions);

// Use Swagger UI to serve API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Use routes
app.use("/api/users", userRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/admissions", admissionRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/lab", labRegistrationRoutes);
app.use("/api/diagnostic-results", diagnosticResultsRoutes);
app.use("/api/roles", roleRoutes);
app.use('/api/treatment', treatmentRoutes);
app.use('/api', dischargeSummaryRoutes);
app.use('/api/services', servicesRoutes);

app.get('/swagger.json', (req, res) => {
  res.json(swaggerDocs);
});

// Basic test route
app.get("/", (req, res) => {
  res.send("Welcome to MediConnect360 Backend");
});

// Server setup
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
