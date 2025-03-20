#!/bin/bash

# Apply MongoDB configurations
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/mongodb-pvc.yaml
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/secrets/mongodb-secret.yaml
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/deployments/mongodb-deployment.yaml
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/services/mongodb-service.yaml

# Wait for MongoDB to be ready
echo "Waiting for MongoDB to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/mongodb

# Apply microservices configurations
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/deployments/auth-deployment.yaml
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/services/auth-service.yaml

kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/deployments/patient-deployment.yaml
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/services/patient-service.yaml

kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/deployments/treatment-deployment.yaml
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/services/treatment-service.yaml

# Apply API Gateway configuration
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/deployments/api-gateway-deployment.yaml
kubectl apply -f /Users/fiyi/Documents/Mediconnect-360/kubernetes/services/api-gateway-service.yaml

# Display the status
kubectl get pods
kubectl get services

# Display access URLs
echo ""
echo "Access the services through these URLs:"
echo "API Gateway: $(minikube service api-gateway --url)"
echo "Auth Service: $(minikube service auth-service --url)"
echo "Patient Service: $(minikube service patient-service --url)"
echo "Treatment Service: $(minikube service treatment-service --url)"
