FROM jenkins/jenkins:lts-jdk17

USER root

# Install necessary packages
RUN apt-get update && \
    apt-get install -y curl gnupg2 && \
    apt-get clean

# Install Node.js
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
    apt-get install -y nodejs && \
    apt-get clean

# Verify installations
RUN node --version && \
    npm --version

# Install Docker binary
RUN curl -fsSL https://get.docker.com -o get-docker.sh && \
    sh get-docker.sh && \
    usermod -aG docker jenkins

USER jenkins
