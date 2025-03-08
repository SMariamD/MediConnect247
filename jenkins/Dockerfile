FROM jenkins/jenkins:lts-jdk17

USER root

# Install necessary packages
RUN apt-get update && \
    apt-get install -y curl gnupg2 lsb-release apt-transport-https ca-certificates software-properties-common && \
    apt-get clean

# Install Node.js
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
    apt-get install -y nodejs && \
    apt-get clean

# Install Docker client
RUN curl -fsSL https://download.docker.com/linux/debian/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg && \
    echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/debian $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null && \
    apt-get update && \
    apt-get install -y docker-ce-cli && \
    apt-get clean

# Verify installations
RUN node --version && \
    npm --version && \
    docker --version

# Make sure docker socket is accessible by Jenkins
RUN groupadd -g 999 docker && \
    usermod -aG docker jenkins

USER jenkins
