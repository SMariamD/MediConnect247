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

# Run ZAP scan against API Gateway (includes all services via proxy)
echo "Starting ZAP scan against API Gateway..."
docker pull ghcr.io/zaproxy/zaproxy:stable
docker run --rm \
  --network=host \
  -v "$(pwd)/reports:/zap/wrk/:rw" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t ${API_GATEWAY_URL} \
  -r /zap/wrk/zap-report.html \
  -z "-config alertThreshold=Medium \
      -config attackStrength=Medium \
      -config replacer.full_list\(0\).description=auth1 \
      -config replacer.full_list\(0\).enabled=true \
      -config replacer.full_list\(0\).matchtype=REQ_HEADER \
      -config replacer.full_list\(0\).matchstr=Authorization \
      -config replacer.full_list\(0\).regex=false \
      -config replacer.full_list\(0\).replacement=Bearer ${JWT_TOKEN} \
      -config replacer.full_list\(1\).description=userId \
      -config replacer.full_list\(1\).enabled=true \
      -config replacer.full_list\(1\).matchtype=REQ_HEADER \
      -config replacer.full_list\(1\).matchstr=x-user-id \
      -config replacer.full_list\(1\).regex=false \
      -config replacer.full_list\(1\).replacement=67c062af3929e239845f7517 \
      -config replacer.full_list\(2\).description=userRole \
      -config replacer.full_list\(2\).enabled=true \
      -config replacer.full_list\(2\).matchtype=REQ_HEADER \
      -config replacer.full_list\(2\).matchstr=x-user-role \
      -config replacer.full_list\(2\).regex=false \
      -config replacer.full_list\(2\).replacement=Clerk" \
  -I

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
