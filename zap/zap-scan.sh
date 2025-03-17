#!/bin/bash

# ZAP Scanning Script for MediConnect-360

# Target URLs based on the port mappings memory
API_GATEWAY_URL="http://localhost:4010"
AUTH_SERVICE_URL="http://localhost:4011"
USER_SERVICE_URL="http://localhost:4012"
REFERRAL_SERVICE_URL="http://localhost:4013"
PATIENT_SERVICE_URL="http://localhost:4014"

# Create ZAP context directory if it doesn't exist
mkdir -p ./reports

# Run ZAP scan against API Gateway (includes all services via proxy)
echo "Starting ZAP scan against API Gateway..."
docker pull ghcr.io/zaproxy/zaproxy:stable
docker run --rm \
  --network=host \
  -v "$(pwd)/reports:/zap/wrk/:rw" \
  -v "$(pwd)/zap-config.conf:/zap/wrk/zap-config.conf:ro" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t ${API_GATEWAY_URL} \
  -c /zap/wrk/zap-config.conf \
  -r /zap/wrk/zap-report.html \
  -I \
  -P "67c062af3929e239845f7517" \
  -z "-config authentication.method=httpHeader -config authentication.header=Authorization -config authentication.valuePattern='Bearer xyz'"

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
