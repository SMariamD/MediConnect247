#!/bin/bash

# Start a local Docker registry
docker run -d -p 5001:5000 --restart=always --name registry registry:2

echo "Local Docker registry is now running at localhost:5001"
echo "To push images use: docker push localhost:5001/your-image:tag"
echo "To check images in registry: curl http://localhost:5001/v2/_catalog"
