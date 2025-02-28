const axios = require('axios');

const referralServiceClient = axios.create({
  baseURL: process.env.REFERRAL_SERVICE_URL || 'http://localhost:3002',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to forward auth token
referralServiceClient.interceptors.request.use(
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
  referralServiceClient
};
