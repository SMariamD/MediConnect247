#!/bin/bash

# ZAP Scanning Script for MediConnect-360

# Target URLs based on the port mappings memory
API_GATEWAY_URL="http://localhost:4010"

# Sample JWT token for authentication (in a real environment, this would be generated)
JWT_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2N2MwNjJhZjM5MjllMjM5ODQ1Zjc1MTciLCJlbWFpbCI6ImNsZXJrQG1lZGljb25uZWN0LmNvbSIsInJvbGUiOiJDbGVyayIsImlhdCI6MTc0MDY5NDIxMCwiZXhwIjoxNzQwNjk3ODEwfQ.example-signature"

# Create ZAP context directory if it doesn't exist
mkdir -p ./reports

# Install dependencies for mock API if needed
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies for mock API..."
  npm install
  echo "Dependencies installed."
fi

# Start the mock API server
echo "Starting mock API server on port 4010..."
node mock-api.js & 

# Save the process ID so we can kill it later
MOCK_API_PID=$!

# Wait for the server to start
echo "Waiting for the server to start..."
sleep 3

# Check if the mock API is running
echo "Checking if the mock API is running at ${API_GATEWAY_URL}..."
if ! curl -s --head --fail ${API_GATEWAY_URL} > /dev/null; then
  echo "ERROR: Mock API is not running at ${API_GATEWAY_URL}"
  # Kill the process if it's still running but not responding
  kill $MOCK_API_PID 2>/dev/null
  exit 1
fi

# Get the host IP address (for accessing from Docker container)
HOST_IP=$(ifconfig | grep -A 1 'en0' | tail -1 | awk '{print $2}')
if [ -z "$HOST_IP" ]; then
  HOST_IP=$(hostname -I | awk '{print $1}')
fi

if [ -z "$HOST_IP" ]; then
  HOST_IP="host.docker.internal"
  echo "Could not determine host IP, using Docker's host.docker.internal"
fi

echo "Using host IP: $HOST_IP"

# Update URL to use the host IP instead of localhost
API_GATEWAY_HOST_URL="http://${HOST_IP}:4010"

# Run ZAP scan against the mock API
echo "Starting ZAP scan against Mock API Gateway at ${API_GATEWAY_HOST_URL}..."
docker pull ghcr.io/zaproxy/zaproxy:stable

# Using Docker with host mapping
docker run --rm \
  -v "$(pwd)/reports:/zap/wrk/:rw" \
  --add-host="host.docker.internal:host-gateway" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t "${API_GATEWAY_HOST_URL}" \
  -r zap-report.html \
  -I \
  -j \
  -d

# Save exit code
exit_code=$?

# Stop the mock API server
echo "Stopping mock API server..."
kill $MOCK_API_PID

# Check if the ZAP scan was successful
if [ $exit_code -ne 0 ]; then
  echo "ZAP scan failed with exit code $exit_code"
else
  echo "ZAP scan completed successfully"
  echo "Report saved to reports/zap-report.html"
fi

exit $exit_code

# Set appropriate exit code
exit_code=$?
if [ ${exit_code} -ne 0 ] && [ ${exit_code} -ne 2 ]; then
  echo "ZAP scan failed with exit code ${exit_code}"
  exit ${exit_code}
else
  echo "ZAP scan completed. Reports saved to ./reports"
  if [ ${exit_code} -eq 2 ]; then
    echo "Security vulnerabilities were found. Please check the report."
  fi
  exit 0
fi
