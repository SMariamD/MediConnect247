#!/bin/bash

# Use k3s kubectl
KUBECTL="k3s kubectl"

# Apply MongoDB configurations
$KUBECTL apply -f /root/MediConnect-360/kubernetes/mongodb-pvc.yaml
$KUBECTL apply -f /root/MediConnect-360/kubernetes/secrets/mongodb-secret.yaml
$KUBECTL apply -f /root/MediConnect-360/kubernetes/deployments/mongodb-deployment.yaml
$KUBECTL apply -f /root/MediConnect-360/kubernetes/services/mongodb-service.yaml

# Wait for MongoDB to be ready
echo "Waiting for MongoDB to be ready..."
$KUBECTL wait --for=condition=available --timeout=300s deployment/mongodb

# Apply microservices configurations
$KUBECTL apply -f /root/MediConnect-360/kubernetes/deployments/auth-deployment.yaml
$KUBECTL apply -f /root/MediConnect-360/kubernetes/services/auth-service.yaml

$KUBECTL apply -f /root/MediConnect-360/kubernetes/deployments/patient-deployment.yaml
$KUBECTL apply -f /root/MediConnect-360/kubernetes/services/patient-service.yaml

$KUBECTL apply -f /root/MediConnect-360/kubernetes/deployments/treatment-deployment.yaml
$KUBECTL apply -f /root/MediConnect-360/kubernetes/services/treatment-service.yaml

# API Gateway (commented out as you don't seem to have this service)
# $KUBECTL apply -f /root/MediConnect-360/kubernetes/deployments/api-gateway-deployment.yaml
# $KUBECTL apply -f /root/MediConnect-360/kubernetes/services/api-gateway-service.yaml

# Display the status
$KUBECTL get pods
$KUBECTL get services

# Get the node IP
NODE_IP=$(hostname -I | awk '{print $1}')

# Display access URLs
echo ""
echo "Access the services through these URLs:"
echo "Auth Service: http://$NODE_IP:30011"
echo "Patient Service: http://$NODE_IP:30014"
echo "Treatment Service: http://$NODE_IP:30013"
