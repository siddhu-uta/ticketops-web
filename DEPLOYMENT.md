# TicketOps Web - Deployment Guide

## 📋 Table of Contents
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Docker Deployment](#docker-deployment)
- [Kubernetes Deployment](#kubernetes-deployment)
- [Docker Swarm Deployment](#docker-swarm-deployment)
- [Azure DevOps CI/CD](#azure-devops-cicd)
- [Configuration](#configuration)
- [Monitoring & Health Checks](#monitoring--health-checks)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

### Required Tools
- **Docker**: Version 20.10+ (for containerization)
- **Node.js**: Version 20.x (for local development)
- **kubectl**: Version 1.25+ (for Kubernetes deployment)
- **Azure CLI**: Latest version (for Azure deployments)
- **Git**: For version control

### Azure Resources (Production)
- Azure Container Registry (ACR)
- Azure Kubernetes Service (AKS) or Docker Swarm cluster
- Azure DevOps organization (for CI/CD)

## 🚀 Quick Start

### Local Development

1. **Install Dependencies**
```bash
npm install
```

2. **Configure Environment**
```bash
# Create config file
cat > public/config/config.json << EOF
{
  "API_BASE_URL": "http://localhost:8080",
  "API_KEY": "",
  "FRONTEND_VERSION": "1.0.0",
  "ENVIRONMENT": "dev"
}
EOF
```

3. **Start Development Server**
```bash
npm run dev
```

Application will be available at: `http://localhost:5173`

### Build for Production
```bash
npm run build
```

## 🐳 Docker Deployment

### Build Docker Image
```bash
docker build -t ticketops-web:latest .
```

### Run Container Locally
```bash
docker run -d \
  --name ticketops-web \
  -p 8080:8080 \
  -e API_BASE_URL=http://localhost:8080 \
  -e API_KEY=your-api-key \
  -e ENVIRONMENT=dev \
  ticketops-web:latest
```

### Verify Deployment
```bash
# Health check
curl http://localhost:8080/health

# Expected response: OK
```

### Push to Azure Container Registry
```bash
# Login to ACR
az acr login --name ticketops

# Tag image
docker tag ticketops-web:latest ticketops.azurecr.io/ticketops-web:latest

# Push image
docker push ticketops.azurecr.io/ticketops-web:latest
```

## ☸️ Kubernetes Deployment

### Prerequisites
1. **Configure kubectl**
```bash
az aks get-credentials --resource-group ticketops-rg --name ticketops-aks
```

2. **Create Namespace**
```bash
kubectl create namespace ticketops-dev
```

### Deploy Application

1. **Update ConfigMap** (`deploy/k8s/frontend/configmap.yml`)
```yaml
data:
  API_BASE_URL: "https://api-dev.ticketops.example.com"
  ENVIRONMENT: "dev"
```

2. **Update Secrets**
```bash
kubectl create secret generic ticketops-web-secrets \
  --from-literal=API_KEY=your-api-key \
  -n ticketops-dev
```

3. **Deploy Resources**
```bash
# Replace environment variables
export ENVIRONMENT=dev
export API_BASE_URL=https://api-dev.ticketops.example.com
export API_KEY=your-api-key

# Apply manifests
envsubst < deploy/k8s/frontend/configmap.yml | kubectl apply -f -
kubectl apply -f deploy/k8s/frontend/deployment.yml -n ticketops-dev
kubectl apply -f deploy/k8s/frontend/service.yml -n ticketops-dev
kubectl apply -f deploy/k8s/frontend/ingress.yml -n ticketops-dev
kubectl apply -f deploy/k8s/frontend/hpa.yml -n ticketops-dev
```

### Verify Deployment
```bash
# Check pods
kubectl get pods -n ticketops-dev

# Check service
kubectl get svc ticketops-web -n ticketops-dev

# Check ingress
kubectl get ingress ticketops-web -n ticketops-dev

# View logs
kubectl logs -f deployment/ticketops-web -n ticketops-dev

# Check HPA status
kubectl get hpa ticketops-web-hpa -n ticketops-dev
```

### Update Deployment
```bash
# Update image
kubectl set image deployment/ticketops-web \
  ticketops-web=ticketops.azurecr.io/ticketops-web:v1.1.0 \
  -n ticketops-dev

# Rollout status
kubectl rollout status deployment/ticketops-web -n ticketops-dev

# Rollback if needed
kubectl rollout undo deployment/ticketops-web -n ticketops-dev
```

## 🐝 Docker Swarm Deployment

### Initialize Swarm (if needed)
```bash
docker swarm init
```

### Create Overlay Network
```bash
docker network create --driver overlay ticketops-network
```

### Deploy Stack

**Development**
```bash
# Set environment variables
export API_KEY=your-api-key

# Deploy stack
docker stack deploy -c deploy/swarm/frontend-stack.dev.yml ticketops
```

**QA**
```bash
docker stack deploy -c deploy/swarm/frontend-stack.qa.yml ticketops
```

**Production**
```bash
docker stack deploy -c deploy/swarm/frontend-stack.prod.yml ticketops
```

### Manage Stack
```bash
# List stacks
docker stack ls

# List services
docker stack services ticketops

# View logs
docker service logs -f ticketops_ticketops-web

# Scale service
docker service scale ticketops_ticketops-web=5

# Update service
docker service update \
  --image ticketops.azurecr.io/ticketops-web:v1.1.0 \
  ticketops_ticketops-web

# Remove stack
docker stack rm ticketops
```

## 🔄 Azure DevOps CI/CD

### Setup Pipeline

1. **Create Service Connections**

   In Azure DevOps → Project Settings → Service Connections:

   - **Azure Container Registry**: `ticketops-acr-connection`
   - **Kubernetes (Dev)**: `ticketops-k8s-dev`
   - **Kubernetes (QA)**: `ticketops-k8s-qa`
   - **Kubernetes (Staging)**: `ticketops-k8s-staging`
   - **Kubernetes (Prod)**: `ticketops-k8s-prod`

2. **Create Pipeline**
   - Go to Pipelines → Create Pipeline
   - Select GitHub repository
   - Choose existing YAML: `pipelines/azure/frontend-ci.yml`
   - Run pipeline

### Pipeline Stages

1. **Build & Test**
   - Install dependencies
   - Run linter
   - Build application
   - Publish artifacts

2. **Security Scanning**
   - NPM audit
   - Trivy filesystem scan

3. **Docker Build & Push**
   - Build multi-stage Docker image
   - Push to Azure Container Registry

4. **Deploy to Dev** (develop branch)
   - Automatic deployment

5. **Deploy to QA** (main branch)
   - Automatic deployment

6. **Deploy to Staging** (main branch)
   - Automatic deployment after QA

7. **Deploy to Production** (main branch)
   - Manual approval required
   - Deployment after Staging

### Environment Variables

Configure in Azure DevOps → Pipelines → Library:

```yaml
Variable Groups:
  - ticketops-web-dev:
      API_BASE_URL: https://api-dev.ticketops.example.com
      API_KEY: <secret>
      
  - ticketops-web-qa:
      API_BASE_URL: https://api-qa.ticketops.example.com
      API_KEY: <secret>
      
  - ticketops-web-staging:
      API_BASE_URL: https://api-staging.ticketops.example.com
      API_KEY: <secret>
      
  - ticketops-web-prod:
      API_BASE_URL: https://api.ticketops.example.com
      API_KEY: <secret>
```

## ⚙️ Configuration

### Runtime Configuration

The application uses runtime configuration loaded from `/config/config.json`:

```json
{
  "API_BASE_URL": "https://api.ticketops.example.com",
  "API_KEY": "optional-api-key",
  "FRONTEND_VERSION": "1.0.0",
  "ENVIRONMENT": "production"
}
```

### Environment Variables

Configure these when deploying:

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `API_BASE_URL` | Backend API URL | `http://localhost:8080` | Yes |
| `API_KEY` | Optional API key | - | No |
| `FRONTEND_VERSION` | Application version | `1.0.0` | No |
| `ENVIRONMENT` | Deployment environment | `dev` | Yes |

### Docker Entrypoint

The `docker-entrypoint.sh` script generates the config file at runtime:

```bash
docker run -d \
  -e API_BASE_URL=https://api.ticketops.example.com \
  -e API_KEY=secret-key \
  -e ENVIRONMENT=production \
  ticketops-web:latest
```

## 📊 Monitoring & Health Checks

### Health Endpoint

```bash
curl http://localhost:8080/health
```

**Response**: `OK`

### Kubernetes Health Probes

**Liveness Probe**:
- Path: `/health`
- Initial Delay: 30s
- Period: 10s
- Timeout: 5s

**Readiness Probe**:
- Path: `/health`
- Initial Delay: 10s
- Period: 5s
- Timeout: 3s

### Monitoring Metrics

**Resource Usage**:
```bash
# Kubernetes
kubectl top pods -n ticketops-dev

# Docker Swarm
docker stats ticketops_ticketops-web
```

**Application Logs**:
```bash
# Kubernetes
kubectl logs -f deployment/ticketops-web -n ticketops-dev

# Docker Swarm
docker service logs -f ticketops_ticketops-web

# Docker
docker logs -f ticketops-web
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Health Check Failing

**Symptoms**: Container restarts, health endpoint returns 502/503

**Solution**:
```bash
# Check Nginx logs
kubectl logs deployment/ticketops-web -n ticketops-dev

# Verify config generation
kubectl exec -it deployment/ticketops-web -n ticketops-dev -- cat /usr/share/nginx/html/config/config.json

# Test health endpoint inside container
kubectl exec -it deployment/ticketops-web -n ticketops-dev -- wget -O- http://localhost:8080/health
```

#### 2. API Connection Failed

**Symptoms**: "Network Error" or CORS errors in browser console

**Solution**:
```bash
# Verify API_BASE_URL configuration
kubectl get configmap ticketops-web-config -n ticketops-dev -o yaml

# Check if API is reachable
curl https://api-dev.ticketops.example.com/api/actuator/health

# Verify CORS headers (backend)
curl -I https://api-dev.ticketops.example.com/api/tickets
```

#### 3. Image Pull Errors

**Symptoms**: `ImagePullBackOff` or `ErrImagePull`

**Solution**:
```bash
# Create image pull secret
kubectl create secret docker-registry acr-secret \
  --docker-server=ticketops.azurecr.io \
  --docker-username=<username> \
  --docker-password=<password> \
  -n ticketops-dev

# Add to deployment
spec:
  template:
    spec:
      imagePullSecrets:
        - name: acr-secret
```

#### 4. SPA Routing Not Working

**Symptoms**: 404 errors on page refresh or direct URL access

**Solution**:
- Verify `nginx.conf` has `try_files $uri $uri/ /index.html;`
- Rebuild Docker image after config changes
- Clear browser cache

#### 5. Configuration Not Loading

**Symptoms**: `API_BASE_URL` is undefined or shows template variables

**Solution**:
```bash
# Verify entrypoint executed
kubectl logs deployment/ticketops-web -n ticketops-dev | grep "Configuration generated"

# Check environment variables
kubectl describe pod <pod-name> -n ticketops-dev | grep -A 10 Environment

# Manually test entrypoint
docker run --rm -it \
  -e API_BASE_URL=http://test.com \
  ticketops-web:latest \
  sh -c "cat /usr/share/nginx/html/config/config.json"
```

### Debug Commands

**Kubernetes**:
```bash
# Describe pod
kubectl describe pod <pod-name> -n ticketops-dev

# Get pod YAML
kubectl get pod <pod-name> -n ticketops-dev -o yaml

# Events
kubectl get events -n ticketops-dev --sort-by='.lastTimestamp'

# Execute shell
kubectl exec -it deployment/ticketops-web -n ticketops-dev -- sh
```

**Docker**:
```bash
# Inspect container
docker inspect ticketops-web

# Execute shell
docker exec -it ticketops-web sh

# View environment
docker exec ticketops-web env
```

### Performance Tuning

**Horizontal Pod Autoscaler**:
```yaml
# Adjust HPA thresholds
spec:
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          averageUtilization: 60  # Lower threshold for faster scaling
```

**Resource Limits**:
```yaml
resources:
  requests:
    memory: "128Mi"  # Increase for better performance
    cpu: "100m"
  limits:
    memory: "256Mi"
    cpu: "500m"
```

## 📚 Additional Resources

- [Backend API Repository](https://github.com/siddhu-uta/ticketops-api)
- [Docker Documentation](https://docs.docker.com/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Azure DevOps Documentation](https://docs.microsoft.com/azure/devops/)
- [Nginx Documentation](https://nginx.org/en/docs/)

## 🆘 Support

For issues or questions:
- Create an issue in the [GitHub repository](https://github.com/siddhu-uta/ticketops-web/issues)
- Contact DevOps team: devops@ticketops.example.com
