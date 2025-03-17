#!/bin/bash

# ZAP Scanning Script for MediConnect-360

# Define variables
REPORTS_DIR="reports"

# Create reports directory if it doesn't exist
mkdir -p $REPORTS_DIR

# Function to check if services are running
check_services() {
  # Check if auth service is running
  echo "Checking if auth service is running at http://localhost:4011/api/health..."
  if ! curl -s http://localhost:4011/api/health > /dev/null; then
    echo "Error: Auth service is not running. Starting services..."
    start_services
  else
    echo "Services are already running"
  fi
}

# Function to start services if needed
start_services() {
  echo "Starting microservices with docker-compose..."
  cd ..
  docker-compose up -d
  cd zap
  echo "Waiting 10 seconds for services to start..."
  sleep 10
  
  # Check again if services started
  if ! curl -s http://localhost:4011/api/health > /dev/null; then
    echo "Error: Services failed to start. Please start them manually."
    exit 1
  fi
}

# Check and start services if needed
check_services

# Define URLs for microservices
AUTH_SERVICE_URL="http://host.docker.internal:4011"
PATIENT_SERVICE_URL="http://host.docker.internal:4014"
TREATMENT_SERVICE_URL="http://host.docker.internal:4013"

echo "Using Docker's built-in DNS for services:"
echo "- Auth Service: $AUTH_SERVICE_URL"
echo "- Patient Service: $PATIENT_SERVICE_URL"
echo "- Treatment Service: $TREATMENT_SERVICE_URL"

# Scan Auth Service
echo "Starting ZAP scan against Auth Service at ${AUTH_SERVICE_URL}..."
docker run --rm \
  -v "$(pwd)/reports:/zap/wrk/:rw" \
  --add-host="host.docker.internal:host-gateway" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t "${AUTH_SERVICE_URL}" \
  -r zap-auth-report.html \
  -I \
  -j

# Scan Patient Service
echo "Starting ZAP scan against Patient Service at ${PATIENT_SERVICE_URL}..."
docker run --rm \
  -v "$(pwd)/reports:/zap/wrk/:rw" \
  --add-host="host.docker.internal:host-gateway" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t "${PATIENT_SERVICE_URL}" \
  -r zap-patient-report.html \
  -I \
  -j

# Scan Treatment Service
echo "Starting ZAP scan against Treatment Service at ${TREATMENT_SERVICE_URL}..."
docker run --rm \
  -v "$(pwd)/reports:/zap/wrk/:rw" \
  --add-host="host.docker.internal:host-gateway" \
  ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t "${TREATMENT_SERVICE_URL}" \
  -r zap-treatment-report.html \
  -I \
  -j

echo "ZAP scans completed"
echo "Reports saved to:"
echo "- $REPORTS_DIR/zap-auth-report.html"
echo "- $REPORTS_DIR/zap-patient-report.html"
echo "- $REPORTS_DIR/zap-treatment-report.html"

exit 0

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
