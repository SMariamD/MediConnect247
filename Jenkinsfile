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
                // Try to extract JIRA key from the most recent commit message
                def commitMessage = sh(script: 'git log -1 --pretty=%B', returnStdout: true).trim()
                echo "Last commit message: ${commitMessage}"
                
                // Extract JIRA issue key from commit message
                def matcher = commitMessage =~ /([A-Z]+-[0-9]+)/
                def issueKey = matcher ? matcher[0][0] : null
                
                // If not found in commit message, try merged branch name
                if (!issueKey) {
                    echo "No JIRA issue found in commit message, checking for merge commits"
                    def mergeCommit = sh(script: 'git log --merges -1 --pretty=%s', returnStdout: true).trim()
                    echo "Last merge commit: ${mergeCommit}"
                    
                    def mergeMatcher = mergeCommit =~ /([A-Z]+-[0-9]+)/
                    issueKey = mergeMatcher ? mergeMatcher[0][0] : null
                }
                
                // If still not found, try branch name as fallback
                if (!issueKey) {
                    echo "No JIRA issue found in commits, checking branch name"
                    def branchName = sh(script: 'git rev-parse --abbrev-ref HEAD', returnStdout: true).trim()
                    echo "Branch name: ${branchName}"
                    
                    def branchMatcher = branchName =~ /([A-Z]+-[0-9]+)/
                    issueKey = branchMatcher ? branchMatcher[0][0] : null
                }
                
                if (issueKey) {
                    echo "Found JIRA issue key: ${issueKey}"
                    jiraComment comment: "Build #${BUILD_NUMBER} passed successfully. Docker images have been pushed and deployed.", issueKey: issueKey
                    jiraTransitionIssue idOrKey: issueKey, input: [transition: [id: '31']]  // Transition to 'In Testing'
                } else {
                    echo "No JIRA issue key found in commit message, merge commit, or branch name"
                }
            }
        }
        failure {
            echo 'Pipeline failed!'
            script {
                // Try to extract JIRA key from the most recent commit message
                def commitMessage = sh(script: 'git log -1 --pretty=%B', returnStdout: true).trim()
                echo "Last commit message: ${commitMessage}"
                
                // Extract JIRA issue key from commit message
                def matcher = commitMessage =~ /([A-Z]+-[0-9]+)/
                def issueKey = matcher ? matcher[0][0] : null
                
                // If not found in commit message, try merged branch name
                if (!issueKey) {
                    echo "No JIRA issue found in commit message, checking for merge commits"
                    def mergeCommit = sh(script: 'git log --merges -1 --pretty=%s', returnStdout: true).trim()
                    echo "Last merge commit: ${mergeCommit}"
                    
                    def mergeMatcher = mergeCommit =~ /([A-Z]+-[0-9]+)/
                    issueKey = mergeMatcher ? mergeMatcher[0][0] : null
                }
                
                // If still not found, try branch name as fallback
                if (!issueKey) {
                    echo "No JIRA issue found in commits, checking branch name"
                    def branchName = sh(script: 'git rev-parse --abbrev-ref HEAD', returnStdout: true).trim()
                    echo "Branch name: ${branchName}"
                    
                    def branchMatcher = branchName =~ /([A-Z]+-[0-9]+)/
                    issueKey = branchMatcher ? branchMatcher[0][0] : null
                }
                
                if (issueKey) {
                    echo "Found JIRA issue key: ${issueKey}"
                    jiraComment comment: "Build #${BUILD_NUMBER} failed. See ${BUILD_URL} for details.", issueKey: issueKey
                } else {
                    echo "No JIRA issue key found in commit message, merge commit, or branch name"
                }
            }
        }
    }
}
