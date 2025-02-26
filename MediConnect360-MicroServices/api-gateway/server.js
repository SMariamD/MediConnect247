const express = require("express");
const axios = require("axios");
const app = express();

app.use(express.json());

// Example for Auth Service Routes
app.all("/api/auth/*", (req, res) => {
  const { method, originalUrl, body, query } = req;
  const authServiceUrl = `http://localhost:3001${originalUrl}`;
  axios({
    method,
    url: authServiceUrl,
    data: body,
    params: query
  })
    .then((response) => {
      res.status(response.status).json(response.data);
    })
    .catch((error) => {
      console.error("Error forwarding request to auth-service:", error);
      res.status(500).json({ message: "Error forwarding request to auth-service" });
    });
});

// Example for User Service Routes
app.all("/api/users/*", (req, res) => {
  const { method, originalUrl, body, query } = req;
  const userServiceUrl = `http://localhost:3002${originalUrl}`;
  axios({
    method,
    url: userServiceUrl,
    data: body,
    params: query
  })
    .then((response) => {
      res.status(response.status).json(response.data);
    })
    .catch((error) => {
      console.error("Error forwarding request to user-service:", error);
      res.status(500).json({ message: "Error forwarding request to user-service" });
    });
});

// Start API Gateway Server
app.listen(3000, () => {
  console.log("API Gateway is running on port 3000...");
});
