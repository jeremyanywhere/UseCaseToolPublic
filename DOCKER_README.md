# Docker Deployment Guide

This guide explains how to containerize and run the Use Case Tool application using Docker.

## Overview

The application consists of two services:
- **Backend**: FastAPI server (Python 3.11)
- **Frontend**: React + Vite application served with Nginx

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- Valid Google OAuth credentials (`token.json`)
- OpenAI API key

## Project Structure

```
.
├── Dockerfile                    # Backend Dockerfile
├── docker-compose.yml            # Orchestrates both services
├── .dockerignore                 # Backend ignore patterns
└── wizard-wizard/
    ├── Dockerfile                # Frontend Dockerfile
    └── .dockerignore             # Frontend ignore patterns
```

## Quick Start

### 1. Set Environment Variables

Create a `.env` file in the project root:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

### 2. Ensure Required Files Exist

Make sure these files are present:
- `token.json` - Google OAuth credentials
- `config.json` - Application configuration with TEMPLATE_ID and LOG_ID

### 3. Build and Run with Docker Compose

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

The services will be available at:
- **Frontend**: http://localhost (port 80)
- **Backend**: http://localhost:8000

### 4. Stop the Services

```bash
# Stop containers
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## Individual Container Builds

### Backend Only

```bash
# Build
docker build -t usecase-backend .

# Run
docker run -p 8000:8000 \
  -e OPENAI_API_KEY=your_key_here \
  -v $(pwd)/token.json:/app/token.json:ro \
  -v $(pwd)/config.json:/app/config.json:ro \
  usecase-backend
```

### Frontend Only

```bash
# Build
cd wizard-wizard
docker build -t usecase-frontend .

# Run
docker run -p 80:80 usecase-frontend
```

## Configuration

### Backend Environment Variables

- `OPENAI_API_KEY` - Required for AI use case generation
- `PYTHONUNBUFFERED=1` - Ensures logs are displayed in real-time

### Frontend Build Arguments

- `VITE_API_BASE_URL` - Backend API URL (default: http://localhost:8000)

To customize the API URL for production:

```bash
docker build \
  --build-arg VITE_API_BASE_URL=https://api.yourcompany.com \
  -t usecase-frontend \
  ./wizard-wizard
```

## Production Deployment

### Security Considerations

1. **Never commit secrets**: Keep `token.json` and API keys out of version control
2. **Use Docker secrets**: For production, use Docker secrets or a secrets manager
3. **HTTPS**: Use a reverse proxy (Nginx, Traefik) with SSL/TLS certificates
4. **CORS**: Update CORS settings in [`main.py`](main.py:28) for production domains

### Example Production Setup with Traefik

```yaml
version: '3.8'

services:
  backend:
    build: .
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.backend.rule=Host(`api.yourcompany.com`)"
      - "traefik.http.routers.backend.tls=true"
      - "traefik.http.routers.backend.tls.certresolver=letsencrypt"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    volumes:
      - ./token.json:/app/token.json:ro
      - ./config.json:/app/config.json:ro

  frontend:
    build:
      context: ./wizard-wizard
      args:
        - VITE_API_BASE_URL=https://api.yourcompany.com
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.frontend.rule=Host(`app.yourcompany.com`)"
      - "traefik.http.routers.frontend.tls=true"
      - "traefik.http.routers.frontend.tls.certresolver=letsencrypt"
```

## Troubleshooting

### Backend Issues

**Problem**: `No valid credentials found`
```bash
# Ensure token.json is mounted correctly
docker-compose exec backend ls -la /app/token.json
```

**Problem**: `OPENAI_API_KEY environment variable not set`
```bash
# Check if environment variable is set
docker-compose exec backend env | grep OPENAI_API_KEY
```

### Frontend Issues

**Problem**: Cannot connect to backend
- Check that `VITE_API_BASE_URL` is correctly configured
- Verify backend is running: `curl http://localhost:8000/ping`

**Problem**: 404 on page refresh
- The Nginx configuration includes SPA routing support
- Verify the nginx config in the Dockerfile is correct

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Health Checks

Both services include health checks:

```bash
# Check health status
docker-compose ps

# Manual health check
curl http://localhost:8000/ping        # Backend
curl http://localhost/                  # Frontend
```

## Development vs Production

### Development
The current setup is optimized for development with:
- Hot reload disabled (use local dev servers for that)
- Volumes mounted for configuration files
- Local port exposure

### Production Recommendations
1. Use multi-stage builds (already implemented for frontend)
2. Run containers as non-root user
3. Use Docker secrets for sensitive data
4. Implement proper logging and monitoring
5. Use container orchestration (Kubernetes, Docker Swarm)
6. Set resource limits in docker-compose.yml

## Resource Limits (Optional)

Add to [`docker-compose.yml`](docker-compose.yml) for production:

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

## Maintenance

### Update Images

```bash
# Rebuild with latest changes
docker-compose build --no-cache

# Pull base image updates
docker-compose pull
docker-compose up -d --build
```

### Clean Up

```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune
```

## Next Steps

- Set up CI/CD pipeline to build and push images
- Configure container registry (Docker Hub, AWS ECR, etc.)
- Implement container monitoring (Prometheus, Grafana)
- Set up automated backups for Google OAuth tokens
