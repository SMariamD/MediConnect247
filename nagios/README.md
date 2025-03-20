# Nagios XI Monitoring for MediConnect-360

This directory contains the configuration for setting up Nagios XI to monitor the MediConnect-360 microservices.

## Setup Instructions

### 1. Start Nagios XI Container

```bash
# Navigate to the nagios directory
cd /Users/fiyi/Documents/Mediconnect-360/nagios

# Start the Nagios XI container
docker-compose up -d
```

### 2. Wait for Nagios XI to Initialize

- Nagios XI may take a few minutes to fully initialize
- You can check the logs with `docker logs -f nagiosxi`
- When ready, you should be able to access the web interface at http://161.35.202.87:9090/

### 3. Import MediConnect-360 Monitoring Configuration

```bash
# Make the import script executable
chmod +x import-config.sh

# Run the import script
./import-config.sh
```

### 4. Configure Nagios XI Web Interface

1. Log in to the Nagios XI web interface at http://161.35.202.87:9090/
   - Default username: nagiosadmin
   - Default password: Check the docker logs for the initial password
2. Go to Configure > Core Config Manager
3. Verify that the MediConnect-360 hosts and services are visible
4. Apply any configuration changes if needed

## Monitoring Details

### Monitored Services

1. **Basic Health Checks**
   - Auth Service: http://161.35.202.87:4011/health
   - Patient Service: http://161.35.202.87:4014/health

2. **Deep Health Checks**
   - Auth Service: http://161.35.202.87:4011/health/deep
   - Patient Service: http://161.35.202.87:4014/health/deep

3. **Infrastructure**
   - Jenkins Web Interface: http://161.35.202.87:8080
   - SonarQube Web Interface: http://161.35.202.87:9000

## Maintenance

### Adding New Services

To monitor additional microservices:

1. Add health endpoints to the new service
2. Update the `mediconnect-services.cfg` file
3. Re-run the import script
4. Verify configuration in the Nagios XI web interface

### Updating Monitoring Configuration

If you need to modify the monitoring configuration:

1. Edit the `configs/mediconnect-services.cfg` file
2. Re-run the import script
3. Verify the configuration in the Nagios XI web interface
