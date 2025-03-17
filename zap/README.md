# ZAP Security Scanning for MediConnect-360

This directory contains the configuration and scripts required for running OWASP ZAP security scanning against the MediConnect-360 application as part of the CI/CD pipeline.

## Files

- `docker-compose.yml` - Docker Compose configuration for running ZAP in a container
- `zap-config.conf` - ZAP configuration file with scan settings
- `zap-scan.sh` - Script for running ZAP scans manually
- `report-template.html` - Custom HTML template for ZAP reports

## Running Manually

To run a ZAP scan manually:

```bash
cd /Users/fiyi/Documents/Mediconnect-360/zap
./zap-scan.sh
```

Or, using Docker Compose directly:

```bash
cd /Users/fiyi/Documents/Mediconnect-360/zap
docker-compose up --exit-code-from zap
```

## Reports

Scan reports are saved to the `reports` directory in HTML format. These reports are also published as part of the Jenkins build artifacts.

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
