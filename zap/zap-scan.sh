#!/bin/bash

# ZAP Scanning Script for MediConnect-360

# Target URLs
API_GATEWAY_URL="http://localhost:4010"
AUTH_SERVICE_URL="http://localhost:4011"
PATIENT_SERVICE_URL="http://localhost:4012"
REFERRAL_SERVICE_URL="http://localhost:4013"

# Create ZAP context directory if it doesn't exist
mkdir -p /Users/fiyi/Documents/Mediconnect-360/zap/reports

# Run ZAP scan against API Gateway (includes all services via proxy)
echo "Starting ZAP scan against API Gateway..."
docker run --rm \
  -v /Users/fiyi/Documents/Mediconnect-360/zap/reports:/zap/wrk/:rw \
  -t owasp/zap2docker-stable zap-baseline.py \
  -t ${API_GATEWAY_URL} \
  -r mediconnect360_api_gateway_report.html \
  -I

# Set appropriate exit code
exit_code=$?
if [ ${exit_code} -ne 0 ] && [ ${exit_code} -ne 2 ]; then
  echo "ZAP scan failed with exit code ${exit_code}"
  exit ${exit_code}
fi

echo "ZAP scan completed. Reports saved to /Users/fiyi/Documents/Mediconnect-360/zap/reports"
exit 0
