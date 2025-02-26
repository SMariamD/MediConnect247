const axios = require('axios');

const patientServiceClient = axios.create({
  baseURL: process.env.PATIENT_SERVICE_URL || 'http://localhost:3001',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to forward auth token
patientServiceClient.interceptors.request.use(
  (config) => {
    const token = config.headers?.authorization;
    if (token) {
      config.headers['Authorization'] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

module.exports = {
  patientServiceClient
};
