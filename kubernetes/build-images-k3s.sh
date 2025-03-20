#!/bin/bash

# Build images (no need for minikube docker-env)
cd /root/MediConnect-360/auth-service
docker build -t mediconnect-auth-service:latest .

cd /root/MediConnect-360/patient-service
docker build -t mediconnect-patient-service:latest .

cd /root/MediConnect-360/treatment-service
docker build -t mediconnect-treatment-service:latest .

# API Gateway (uncomment if you have one)
# cd /root/MediConnect-360/api-gateway
# docker build -t mediconnect-api-gateway:latest .

# List the built images
docker images | grep mediconnect

echo "All images built successfully!"
