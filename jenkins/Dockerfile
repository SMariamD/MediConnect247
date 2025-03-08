FROM jenkins/jenkins:lts-jdk17

USER root

# Install necessary packages
RUN apt-get update && \
    apt-get install -y curl gnupg2 lsb-release && \
    apt-get clean

# Install Node.js
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
    apt-get install -y nodejs && \
    apt-get clean

# Verify installations
RUN node --version && \
    npm --version

USER jenkins
