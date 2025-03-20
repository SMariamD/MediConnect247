#!/bin/bash

# Script to import MediConnect-360 monitoring configuration into Nagios XI container

# Make the script executable
chmod +x "$0"

# Check if docker is running
if ! docker ps > /dev/null 2>&1; then
  echo "Error: Docker is not running. Please start Docker first."
  exit 1
fi

# Check if Nagios container is running
if ! docker ps | grep -q "nagiosxi"; then
  echo "Error: Nagios XI container is not running. Please start it first with:"
  echo "cd /Users/fiyi/Documents/Mediconnect-360/nagios && docker-compose up -d"
  exit 1
fi

# Copy configuration file into the container
echo "Copying configuration files to Nagios XI container..."
docker cp /Users/fiyi/Documents/Mediconnect-360/nagios/configs/mediconnect-services.cfg nagiosxi:/usr/local/nagios/etc/objects/

# Add include directive to nagios.cfg if not already present
echo "Updating main Nagios configuration to include MediConnect services..."
docker exec nagiosxi bash -c '
  # Check if include is already there
  if ! grep -q "mediconnect-services.cfg" /usr/local/nagios/etc/nagios.cfg; then
    echo "cfg_file=/usr/local/nagios/etc/objects/mediconnect-services.cfg" >> /usr/local/nagios/etc/nagios.cfg
  fi
'

# Verify Nagios configuration
echo "Verifying Nagios configuration..."
docker exec nagiosxi /usr/local/nagios/bin/nagios -v /usr/local/nagios/etc/nagios.cfg

# If verification succeeds, restart Nagios
if [ $? -eq 0 ]; then
  echo "Configuration verified successfully. Restarting Nagios..."
  docker exec nagiosxi service nagios restart
  echo "Nagios XI has been updated with MediConnect-360 monitoring configuration."
  echo "You can now access the Nagios XI dashboard at http://161.35.202.87:9090/"
  echo "Default credentials are typically:"
  echo "  Username: nagiosadmin"
  echo "  Password: (Check the Docker logs for the initial password)"
else
  echo "Configuration verification failed. Please check the errors above."
fi
