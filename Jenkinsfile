pipeline {
  agent any
  options {
    skipDefaultCheckout()
    timeout(time: 15, unit: 'MINUTES')
  }
  stages {
    stage('Clonar') {
      steps {
        checkout scm
        sh 'git log -1 --oneline'
      }
    }
  }
}