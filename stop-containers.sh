#!/bin/bash

# Script to stop any containers that might conflict with Jenkins ZAP scans

echo "Checking for running containers..."
docker ps

echo -e "\nStopping any containers using the ports needed for MediConnect-360 services..."

# Stop containers using the Auth Service port (4011)
AUTH_CONTAINERS=$(docker ps -q --filter publish=4011)
if [ ! -z "$AUTH_CONTAINERS" ]; then
    echo "Stopping containers using Auth Service port (4011):"
    docker stop $AUTH_CONTAINERS
fi

# Stop containers using the Treatment Service port (4013)
TREATMENT_CONTAINERS=$(docker ps -q --filter publish=4013)
if [ ! -z "$TREATMENT_CONTAINERS" ]; then
    echo "Stopping containers using Treatment Service port (4013):"
    docker stop $TREATMENT_CONTAINERS
fi

# Stop containers using the Patient Service port (4014)
PATIENT_CONTAINERS=$(docker ps -q --filter publish=4014)
if [ ! -z "$PATIENT_CONTAINERS" ]; then
    echo "Stopping containers using Patient Service port (4014):"
    docker stop $PATIENT_CONTAINERS
fi

# Stop any existing ZAP containers
ZAP_CONTAINERS=$(docker ps -q --filter name=zap)
if [ ! -z "$ZAP_CONTAINERS" ]; then
    echo "Stopping existing ZAP containers:"
    docker stop $ZAP_CONTAINERS
fi

echo -e "\nCurrent running containers after cleanup:"
docker ps

echo -e "\nYou can now run the Jenkins pipeline without port conflicts."
