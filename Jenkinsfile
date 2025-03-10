pipeline {
    agent any
    
    environment {
        DOCKER_REGISTRY = "localhost:5001"
        AUTH_SERVICE_IMAGE = "${DOCKER_REGISTRY}/mediconnect-auth-service"
        PATIENT_SERVICE_IMAGE = "${DOCKER_REGISTRY}/mediconnect-patient-service"
        TREATMENT_SERVICE_IMAGE = "${DOCKER_REGISTRY}/mediconnect-treatment-service"
        
        // JIRA configuration
        JIRA_SITE = "MediConnect-JIRA"
        JIRA_PROJECT = "SCRUM"
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
                sh 'node --version'
                sh 'npm --version'
            }
        }
        
        stage('Build Auth Service') {
            steps {
                dir('auth-service') {
                    sh 'npm install'
                    sh 'npm test'
                    sh "docker build -t ${AUTH_SERVICE_IMAGE}:${BUILD_NUMBER} -t ${AUTH_SERVICE_IMAGE}:latest ."
                }
            }
        }
        
        stage('Build Patient Service') {
            steps {
                dir('patient-service') {
                    sh 'npm install'
                    sh 'npm test'
                    sh "docker build -t ${PATIENT_SERVICE_IMAGE}:${BUILD_NUMBER} -t ${PATIENT_SERVICE_IMAGE}:latest ."
                }
            }
        }
        
        stage('Build Treatment Service') {
            steps {
                dir('treatment-service') {
                    sh 'npm install'
                    sh 'npm test'
                    sh "docker build -t ${TREATMENT_SERVICE_IMAGE}:${BUILD_NUMBER} -t ${TREATMENT_SERVICE_IMAGE}:latest ."
                }
            }
        }
        
        stage('Integration Testing with Mocha') {
            steps {
                sh 'npm install mocha chai chai-http'
                sh 'npm run test:mocha || true'
                junit(testResults: 'mochawesome-report/mochawesome.xml', allowEmptyResults: true)
            }
        }
        
        stage('Push Images') {
            steps {
                sh "docker push ${AUTH_SERVICE_IMAGE}:${BUILD_NUMBER}"
                sh "docker push ${AUTH_SERVICE_IMAGE}:latest"
                sh "docker push ${PATIENT_SERVICE_IMAGE}:${BUILD_NUMBER}"
                sh "docker push ${PATIENT_SERVICE_IMAGE}:latest"
                sh "docker push ${TREATMENT_SERVICE_IMAGE}:${BUILD_NUMBER}"
                sh "docker push ${TREATMENT_SERVICE_IMAGE}:latest"
            }
        }
        
        stage('Deploy') {
            steps {
                sh 'docker-compose down || true'
                sh 'docker-compose up -d'
            }
        }
    }
    
    post {
        success {
            echo 'Pipeline completed successfully!'
            script {
                def branchName = sh(script: 'git rev-parse --abbrev-ref HEAD', returnStdout: true).trim()
                def matcher = branchName =~ /([A-Z]+-[0-9]+)/
                def issueKey = matcher ? matcher[0][0] : null
                
                if (issueKey) {
                    jiraComment comment: "Build #${BUILD_NUMBER} passed successfully. Docker images have been pushed and deployed.", issueKey: issueKey
                    jiraTransitionIssue idOrKey: issueKey, input: [transition: [id: '31']]  // Transition to 'In Testing'
                }
            }
        }
        failure {
            echo 'Pipeline failed!'
            script {
                def branchName = sh(script: 'git rev-parse --abbrev-ref HEAD', returnStdout: true).trim()
                def matcher = branchName =~ /([A-Z]+-[0-9]+)/
                def issueKey = matcher ? matcher[0][0] : null
                
                if (issueKey) {
                    jiraComment comment: "Build #${BUILD_NUMBER} failed. See ${BUILD_URL} for details.", issueKey: issueKey
                }
            }
        }
    }
}
