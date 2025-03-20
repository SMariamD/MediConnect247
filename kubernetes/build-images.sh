#!/bin/bash

# Point shell to minikube's docker daemon
eval $(minikube docker-env)

# Build images
cd /Users/fiyi/Documents/Mediconnect-360/auth-service
docker build -t mediconnect-auth-service:latest .

cd /Users/fiyi/Documents/Mediconnect-360/patient-service
docker build -t mediconnect-patient-service:latest .

cd /Users/fiyi/Documents/Mediconnect-360/treatment-service
docker build -t mediconnect-treatment-service:latest .

# If you have an API Gateway service
# cd /Users/fiyi/Documents/Mediconnect-360/api-gateway
# docker build -t mediconnect-api-gateway:latest .

# List the built images
docker images | grep mediconnect

echo "All images built successfully!"
