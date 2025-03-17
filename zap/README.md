# ZAP Security Scanning for MediConnect-360

This directory contains the configuration and scripts required for running OWASP ZAP security scanning against the MediConnect-360 application as part of the CI/CD pipeline.

## Files

- `docker-compose.yml` - Docker Compose configuration for running ZAP in a container
- `zap-config.conf` - ZAP configuration file with scan settings
- `zap-scan.sh` - Script for running ZAP scans manually
- `report-template.html` - Custom HTML template for ZAP reports

## Jenkins Integration

The ZAP scanning has been integrated into the Jenkins pipeline via:

1. A main `zap` service in `docker-compose.yml` that runs all individual scans sequentially
2. Updated Jenkinsfile to publish multiple HTML reports for each microservice
3. Consistent usage of host.docker.internal to access services from within the ZAP container

## Running Manually

To run a ZAP scan manually:

```bash
# Navigate to the zap directory
cd zap

# Ensure you have access to the Docker image
docker pull ghcr.io/zaproxy/zaproxy:stable

# Run the scan script
chmod +x ./zap-scan.sh
./zap-scan.sh
```

Or, using Docker Compose directly:

```bash
cd zap
docker-compose up --exit-code-from zap
```

## Configuration

The scanning configuration is controlled by `zap-config.conf`, which includes:

- Alert thresholds (Low, Medium, High)
- URL exclusion patterns
- Authentication settings
- Target microservices

The scanner is configured to target the MediConnect-360 services using their exposed ports:

- API Gateway: 4010
- Auth Service: 4011
- User Service: 4012
- Referral Service: 4013
- Patient Service: 4014

## Reports

Scan reports are saved to the `reports` directory in HTML format. These reports are also published as part of the Jenkins build artifacts.

## Interpreting Results

ZAP scans will return the following exit codes:

- `0`: No issues found
- `1`: Scan failed to run correctly
- `2`: Vulnerabilities found (Jenkins will mark the build as unstable)

Common alerts you might see include:

- Cross-Site Scripting (XSS)
- SQL Injection
- Insecure JWT implementation
- Missing security headers
- CORS misconfiguration

## Jenkins Integration

The ZAP scan runs as part of the Jenkins pipeline after the application deployment stage. The pipeline will:

1. Create the reports directory
2. Wait for services to be fully up
3. Run the ZAP scan against all microservices
4. Publish the HTML report as a build artifact
5. Mark the build as unstable if vulnerabilities are found

## Configuration

You can customize the ZAP scan by modifying the `zap-config.conf` file:

- `alertThreshold` - Set the minimum alert level to report (High, Medium, Low, Info)
- `attackStrength` - Set the strength of the attacks (High, Medium, Low)
- Rules can be enabled or disabled as needed

## Integration with Jenkins

The ZAP scan is automatically run as part of the Jenkins pipeline, in the "Security Scan with ZAP" stage.

## Further Resources

- [OWASP ZAP Documentation](https://www.zaproxy.org/docs/)
- [ZAP Docker Documentation](https://www.zaproxy.org/docs/docker/)
