# Jenkins Setup for MediConnect-360

This directory contains the Docker configuration for setting up Jenkins CI/CD pipeline for the MediConnect-360 microservices project.

## Prerequisites

- Docker and Docker Compose installed
- Network access to Docker Hub
- Git installed

## Getting Started

1. Start Jenkins container:

```bash
cd jenkins
mkdir jenkins_home
docker-compose up -d
```

2. Retrieve the initial admin password:

```bash
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

3. Access Jenkins at http://localhost:8080 and follow the installation wizard:
   - Enter the admin password from step 2
   - Install suggested plugins
   - Create an admin user
   - Configure Jenkins URL

## Configuring the Pipeline

1. In Jenkins, create a new Pipeline job
2. Configure SCM to point to your MediConnect-360 repository
3. Set the Script Path to "Jenkinsfile"
4. Save and run the pipeline

## Pipeline Stages

The Jenkinsfile in the root directory defines a pipeline with the following stages:

1. **Checkout**: Fetches the code from your Git repository
2. **Build Auth Service**: Builds and tests the Auth microservice
3. **Build Patient Service**: Builds and tests the Patient microservice
4. **Build Treatment Service**: Builds and tests the Treatment microservice
5. **Push Images**: Pushes Docker images to the registry
6. **Deploy**: Updates the running services with the new versions

## Troubleshooting

- If Jenkins cannot access Docker, ensure the Docker socket is properly mounted
- For permission issues, you may need to run: `chmod 666 /var/run/docker.sock` on the host
- Check Jenkins logs: `docker logs jenkins`

## References

- [Jenkins Documentation](https://www.jenkins.io/doc/)
- [Jenkins Pipeline Syntax](https://www.jenkins.io/doc/book/pipeline/syntax/)
- [Docker in Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/docker/)
