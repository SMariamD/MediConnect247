# MediConnect-360 Jenkins ZAP Integration Fix

This document outlines the changes made to successfully integrate OWASP ZAP security scanning with the Jenkins pipeline.

## Problem

The Jenkins pipeline was failing during the Security Scan with ZAP stage with the following issues:

1. The pipeline was looking for a service named `zap` in the docker-compose.yml file, but only individual scan services existed
2. The HTML Publisher Plugin was attempting to publish a report file with an incorrect name
3. Port conflicts were occurring when multiple containers were running simultaneously

## Solution

### 1. Added a main `zap` service to the docker-compose.yml file

We added a new service entry that runs all three scans sequentially:

```yaml
zap:
  image: ghcr.io/zaproxy/zaproxy:stable
  container_name: zap-scanner-all
  command: ["/bin/sh", "-c", "/zap/zap-baseline.py -t http://host.docker.internal:4011 -r zap-auth-report.html -I && /zap/zap-baseline.py -t http://host.docker.internal:4014 -r zap-patient-report.html -I && /zap/zap-baseline.py -t http://host.docker.internal:4013 -r zap-treatment-report.html -I && cp *.html /zap/wrk/ && echo 'All scans completed'"]
  volumes:
    - ./reports:/zap/wrk:rw
  extra_hosts:
    - "host.docker.internal:host-gateway"
```

This allows the Jenkins pipeline to continue using the command `docker-compose up --exit-code-from zap` which it was already attempting to use.

### 2. Updated the Jenkinsfile

We modified the publishHTML section to correctly publish all three report files:

```groovy
publishHTML([
    allowMissing: true,
    alwaysLinkToLastBuild: true,
    keepAll: true,
    reportDir: 'zap/reports',
    reportFiles: 'zap-auth-report.html,zap-patient-report.html,zap-treatment-report.html',
    reportName: 'ZAP Security Reports',
    reportTitles: 'Auth Service,Patient Service,Treatment Service'
])
```

### 3. Required Jenkins Plugin

The Jenkins instance must have the HTML Publisher Plugin installed. This can be done from the Jenkins UI:
1. Navigate to "Manage Jenkins" > "Manage Plugins"
2. Go to the "Available" tab
3. Search for "HTML Publisher Plugin"
4. Install without restarting Jenkins

## Testing the Integration

1. Push these changes to GitHub
2. Pull the changes on your Digital Ocean VM
3. Before running the Jenkins pipeline, ensure no containers are running that would cause port conflicts:
   ```bash
   docker ps
   docker stop [conflicting-container-ids]
   ```
4. Run the pipeline from the Jenkins UI

## Troubleshooting

If issues persist:

1. Check the Jenkins logs for detailed error messages
2. Ensure the "HTML Publisher Plugin" is installed and active
3. Verify all required ports (4011, 4013, 4014) are available and not in use by other containers
4. Manually run the ZAP scan on the VM to test the configuration:
   ```bash
   cd /path/to/Mediconnect-360/zap
   docker-compose up zap
   ```
