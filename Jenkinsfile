pipeline {
    agent { label 'rootless-docker' }

    environment {
        BACKEND_REPO  = 'agrilink-backend'
        FRONTEND_REPO = 'agrilink-frontend'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    set -e
                    docker build -t "agrilink-backend:$BUILD_NUMBER" ./backend
                    docker build -t "agrilink-frontend:$BUILD_NUMBER" ./frontend
                '''
            }
        }

        stage('Test & Verify') {
            parallel {
                stage('Backend Tests') {
                    steps {
                        sh 'docker run --rm "agrilink-backend:$BUILD_NUMBER" npm test'
                    }
                }
                stage('Frontend Lint & Build') {
                    steps {
                        sh 'docker run --rm "agrilink-frontend:$BUILD_NUMBER" sh -c "npm run lint && npm run build"'
                    }
                }
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DH_USER',
                    passwordVariable: 'DH_PASS'
                )]) {
                    sh '''
                        set -e
                        echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin

                        docker tag "agrilink-backend:$BUILD_NUMBER" "$DH_USER/$BACKEND_REPO:$BUILD_NUMBER"
                        docker tag "agrilink-backend:$BUILD_NUMBER" "$DH_USER/$BACKEND_REPO:latest"
                        docker tag "agrilink-frontend:$BUILD_NUMBER" "$DH_USER/$FRONTEND_REPO:$BUILD_NUMBER"
                        docker tag "agrilink-frontend:$BUILD_NUMBER" "$DH_USER/$FRONTEND_REPO:latest"

                        docker push "$DH_USER/$BACKEND_REPO:$BUILD_NUMBER"
                        docker push "$DH_USER/$BACKEND_REPO:latest"
                        docker push "$DH_USER/$FRONTEND_REPO:$BUILD_NUMBER"
                        docker push "$DH_USER/$FRONTEND_REPO:latest"

                        docker rmi "$DH_USER/$BACKEND_REPO:$BUILD_NUMBER" "$DH_USER/$BACKEND_REPO:latest" \
                                   "$DH_USER/$FRONTEND_REPO:$BUILD_NUMBER" "$DH_USER/$FRONTEND_REPO:latest" || true
                    '''
                }
            }
        }

             stage('Deploy to AWS') {
         steps {
             withCredentials([
                 usernamePassword(
                     credentialsId: 'dockerhub-creds',
                     usernameVariable: 'DH_USER',
                     passwordVariable: 'DH_PASS'
                 ),
                 sshUserPrivateKey(
                     credentialsId: 'aws-ec2-ssh',
                     keyFileVariable: 'SSH_KEY',
                     usernameVariable: 'SSH_USER'
                 ),
                 string(
                     credentialsId: 'aws-ec2-ip',
                     variable: 'EC2_IP'
                 )
             ]) {
                 sh '''
                     set -e
                     chmod 600 "$SSH_KEY"
                     scp -i "$SSH_KEY" -o StrictHostKeyChecking=no \
                         docker-compose.hub.yml "$SSH_USER@$EC2_IP:~/docker-compose.hub.yml"

                     ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SSH_USER@$EC2_IP" \
                         "DOCKERHUB_USER=$DH_USER VITE_API_URL=http://$EC2_IP:5000 docker compose -f ~/docker-compose.hub.yml pull && DOCKERHUB_USER=$DH_USER VITE_API_URL=http://$EC2_IP:5000 docker compose -f ~/docker-compose.hub.yml up -d"
                 '''
             }
         }
     }






    }

    post {
        always {
            sh 'docker logout || true'
            sh 'docker rmi "agrilink-backend:$BUILD_NUMBER" "agrilink-frontend:$BUILD_NUMBER" || true'
        }
    }
}
