#!/bin/bash

# Apply security fixes to all microservices
echo "Applying security fixes to MediConnect-360 microservices..."

# Copy the security-fixes.js file to each service
SERVICES=("auth" "patient" "treatment")

for service in "${SERVICES[@]}"; do
  SERVICE_DIR="services/${service}"
  
  # Check if service directory exists
  if [ -d "$SERVICE_DIR" ]; then
    echo "Applying security fixes to $service service..."
    
    # Copy security fixes module
    cp security-fixes.js "$SERVICE_DIR/"
    
    # Check if app.js or index.js exists and modify it
    if [ -f "$SERVICE_DIR/app.js" ]; then
      APP_FILE="$SERVICE_DIR/app.js"
    elif [ -f "$SERVICE_DIR/index.js" ]; then
      APP_FILE="$SERVICE_DIR/index.js"
    else
      echo "Could not find main app file for $service service. Skipping..."
      continue
    fi
    
    # Add import for security middleware if not already there
    if ! grep -q "require('./security-fixes')" "$APP_FILE"; then
      echo "Modifying $APP_FILE to include security middleware..."
      
      # Find the express app creation line
      APP_LINE=$(grep -n "const app = express()" "$APP_FILE" | cut -d':' -f1)
      
      if [ -n "$APP_LINE" ]; then
        # Add security middleware after app creation
        NEW_LINE=$((APP_LINE + 1))
        
        # Add the middleware import
        sed -i.bak "${NEW_LINE}i\\
// Security middleware to fix issues found in ZAP scan\\
const securityMiddleware = require('./security-fixes');\\
securityMiddleware(app);\\
" "$APP_FILE"
        
        echo "Security middleware added to $APP_FILE"
      else
        echo "Could not find express app creation in $APP_FILE. Please add security middleware manually."
      fi
    else
      echo "Security middleware already added to $APP_FILE"
    fi
  else
    echo "Service directory $SERVICE_DIR not found. Skipping..."
  fi
done

echo "Security fixes applied. Please rebuild and restart your Docker containers to apply the changes."
echo "You can do this by running: docker compose down && docker compose up -d"
