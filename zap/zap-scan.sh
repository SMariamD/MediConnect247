#!/bin/bash

# ZAP Scanning Script for MediConnect-360

# Target URLs based on the port mappings memory
API_GATEWAY_URL="http://localhost:4010"
AUTH_SERVICE_URL="http://localhost:4011"
USER_SERVICE_URL="http://localhost:4012"
REFERRAL_SERVICE_URL="http://localhost:4013"
PATIENT_SERVICE_URL="http://localhost:4014"

# Sample JWT token for authentication (in a real environment, this would be generated)
JWT_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2N2MwNjJhZjM5MjllMjM5ODQ1Zjc1MTciLCJlbWFpbCI6ImNsZXJrQG1lZGljb25uZWN0LmNvbSIsInJvbGUiOiJDbGVyayIsImlhdCI6MTc0MDY5NDIxMCwiZXhwIjoxNzQwNjk3ODEwfQ.example-signature"

# Create ZAP context directory if it doesn't exist
mkdir -p ./reports

# Check if the API Gateway is running
echo "Checking if the API Gateway is running at ${API_GATEWAY_URL}..."
if ! curl -s --head --fail ${API_GATEWAY_URL} > /dev/null; then
  echo "ERROR: API Gateway is not running at ${API_GATEWAY_URL}"
  echo "Please start the microservices before running the ZAP scan"
  exit 1
fi

# Run ZAP scan against API Gateway (includes all services via proxy)
echo "Starting ZAP scan against API Gateway..."
docker pull ghcr.io/zaproxy/zaproxy:stable

# Using a simpler approach with just the essential parameters
docker run --rm \
  --network=host \
  -v "$(pwd)/reports:/zap/wrk/:rw" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t "${API_GATEWAY_URL}" \
  -r zap-report.html \
  -I \
  -j \
  -d

# Save exit code
exit_code=$?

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
