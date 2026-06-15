# Docker and Containers

> Containerize your Python applications

**Level:** Advanced | **Time:** 3h

[Back to Index](../README.md) | [Previous: Testing](../09-testing/README.md)

---

## Table of Contents

- [What is Docker](#what-is-docker)
- [Images vs Containers](#images-vs-containers)
- [Dockerfile](#dockerfile)
- [Docker Compose](#docker-compose)
- [Docker Volumes](#docker-volumes)
- [Multi-Stage Builds](#multi-stage-builds)
- [Docker Best Practices](#docker-best-practices)
- [.dockerignore](#dockerignore)
- [Docker with FastAPI](#docker-with-fastapi)
- [Exercises](#exercises)

---

## What is Docker

Docker is a platform for building, running, and distributing applications in lightweight, portable containers. Containers package your application with all its dependencies, ensuring consistent behavior across environments.

### Why Docker

- **Consistency:** Same environment in development, testing, and production
- **Isolation:** Each container is independent and self-contained
- **Portability:** Run anywhere Docker is installed
- **Efficiency:** Containers share the host OS kernel, unlike VMs
- **Scalability:** Quickly spin up multiple instances

### Key Concepts

```
┌─────────────────────────────────────────┐
│              Host Machine               │
│  ┌──────────┐  ┌──────────┐            │
│  │Container │  │Container │  Docker     │
│  │   App A  │  │   App B  │  Engine    │
│  └──────────┘  └──────────┘            │
│       │             │                   │
│  ┌──────────────────────────┐          │
│  │    Docker Engine         │          │
│  └──────────────────────────┘          │
│       │                                 │
│  ┌──────────────────────────┐          │
│  │    Host OS (Linux)       │          │
│  └──────────────────────────┘          │
└─────────────────────────────────────────┘
```

---

## Images vs Containers

### Docker Image

A Docker image is a read-only template with instructions for creating a container. Think of it as a blueprint.

### Docker Container

A container is a runnable instance of an image. You can create, start, stop, and delete containers.

### Analogy

- **Image:** Class (blueprint)
- **Container:** Object (instance)

```bash
# Pull an image
docker pull python:3.12-slim

# List images
docker images

# Run a container from an image
docker run python:3.12-slim python -c "print('Hello from Docker!')"

# List running containers
docker ps

# List all containers (including stopped)
docker ps -a
```

---

## Dockerfile

A `Dockerfile` is a text file containing instructions to build a Docker image.

### Basic Dockerfile

```dockerfile
# Use official Python base image
FROM python:3.12-slim

# Set working directory
WORKDIR /app

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first (for caching)
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port
EXPOSE 8000

# Run the application
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Dockerfile Instructions

| Instruction | Purpose |
|-------------|---------|
| `FROM` | Base image to build from |
| `WORKDIR` | Set working directory inside container |
| `COPY` | Copy files from host to container |
| `ADD` | Copy files (with URL/tar support) |
| `RUN` | Execute commands during build |
| `ENV` | Set environment variables |
| `ARG` | Build-time variables |
| `EXPOSE` | Document container port |
| `CMD` | Default command to run |
| `ENTRYPOINT` | Main executable (not easily overridden) |
| `USER` | Set user for subsequent instructions |
| `LABEL` | Add metadata to image |
| `VOLUME` | Declare mount points |
| `HEALTHCHECK` | Add health check command |

### CMD vs ENTRYPOINT

```dockerfile
# CMD: Can be overridden at runtime
CMD ["uvicorn", "app:app", "--host", "0.0.0.0"]

# ENTRYPOINT: Always runs, CMD provides default args
ENTRYPOINT ["uvicorn"]
CMD ["app:app", "--host", "0.0.0.0"]

# Override CMD at runtime:
# docker run myimage uvicorn app:app --host 0.0.0.0 --port 8000
```

### COPY vs ADD

```dockerfile
# COPY: Simple file copy (preferred)
COPY requirements.txt .
COPY ./src ./src

# ADD: COPY + auto-extract tar + support URLs
ADD archive.tar.gz /app/
ADD https://example.com/file.txt /app/
```

---

## Docker Compose

Docker Compose defines and runs multi-container applications using a `docker-compose.yml` file.

### Basic Compose File

```yaml
# docker-compose.yml
version: "3.8"

services:
  web:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/myapp
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
    volumes:
      - .:/app

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: myapp
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

### Compose Commands

```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# Stop all services
docker-compose down

# Rebuild images
docker-compose up --build

# View logs
docker-compose logs

# View logs for specific service
docker-compose logs web

# Execute command in running container
docker-compose exec web python manage.py migrate

# Scale a service
docker-compose up --scale web=3

# View running services
docker-compose ps
```

### Compose with Profiles

```yaml
services:
  web:
    build: .
    profiles:
      - default
      - production

  celery:
    build: .
    command: celery -A app worker
    profiles:
      - default

  test:
    build: .
    command: pytest
    profiles:
      - testing
```

```bash
# Run default profile
docker-compose up

# Run with testing profile
docker-compose --profile testing up
```

---

## Docker Volumes

Volumes persist data outside containers and enable data sharing between containers.

### Types of Volumes

```yaml
services:
  db:
    image: postgres:16-alpine
    volumes:
      # Named volume (managed by Docker)
      - postgres_data:/var/lib/postgresql/data

      # Bind mount (host directory)
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql

      # Anonymous volume
      - /var/lib/postgresql/data

volumes:
  postgres_data:
```

### Volume Commands

```bash
# Create a volume
docker volume create mydata

# List volumes
docker volume ls

# Inspect a volume
docker volume inspect mydata

# Remove a volume
docker volume rm mydata

# Remove all unused volumes
docker volume prune

# Run with bind mount
docker run -v $(pwd)/data:/app/data python:3.12

# Run with read-only mount
docker run -v $(pwd)/config:/app/config:ro python:3.12
```

---

## Multi-Stage Builds

Multi-stage builds reduce final image size by separating build and runtime stages.

### Production Dockerfile

```dockerfile
# Stage 1: Build
FROM python:3.12-slim AS builder

WORKDIR /app

RUN pip install --no-cache-dir poetry==1.7.1

COPY pyproject.toml poetry.lock ./

RUN poetry export -f requirements.txt -o requirements.txt --without dev

COPY . .

RUN poetry build

# Stage 2: Runtime
FROM python:3.12-slim AS runtime

WORKDIR /app

# Install only production dependencies
COPY --from=builder /app/requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# Copy only built package
COPY --from=builder /app/dist/*.whl .

RUN pip install --no-cache-dir *.whl && rm *.whl

EXPOSE 8000

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Node.js + Python Build

```dockerfile
# Build frontend
FROM node:20-alpine AS frontend

WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

# Python backend
FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
COPY --from=frontend /app/dist ./static

CMD ["uvicorn", "app:app", "--host", "0.0.0.0"]
```

---

## Docker Best Practices

### Use Slim Base Images

```dockerfile
# Bad: Large image (~900MB)
FROM python:3.12

# Good: Slim image (~150MB)
FROM python:3.12-slim

# Better: Alpine image (~50MB, may need extra packages)
FROM python:3.12-alpine
```

### Leverage Build Cache

```dockerfile
# Bad: Changes frequently, invalidates cache
COPY . .
RUN pip install -r requirements.txt

# Good: Copy requirements first
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
```

### Minimize Layers

```dockerfile
# Bad: Multiple RUN commands
RUN apt-get update
RUN apt-get install -y gcc
RUN apt-get clean

# Good: Single RUN command
RUN apt-get update && \
    apt-get install -y --no-install-recommends gcc && \
    rm -rf /var/lib/apt/lists/*
```

### Use .dockerignore

```dockerignore
__pycache__
*.pyc
*.pyo
.env
.git
.gitignore
.vscode
.pytest_cache
htmlcov
.coverage
tests/
docker-compose.yml
*.md
```

### Run as Non-Root User

```dockerfile
FROM python:3.12-slim

# Create non-root user
RUN groupadd -r appuser && useradd -r -g appuser appuser

WORKDIR /app

COPY --chown=appuser:appuser . .

USER appuser

CMD ["python", "app.py"]
```

### Security Scanning

```bash
# Scan image for vulnerabilities
docker scan myimage:latest

# Use Trivy
trivy image myimage:latest
```

---

## .dockerignore

Create a `.dockerignore` file to exclude files from the build context:

```dockerignore
# Version control
.git
.gitignore

# Python
__pycache__
*.pyc
*.pyo
*.egg-info
.eggs/
dist/
build/
*.egg

# Virtual environments
venv/
.env
.venv/

# IDE
.vscode/
.idea/

# Testing
.pytest_cache/
htmlcov/
.coverage
tests/

# Documentation
*.md
LICENSE

# Docker
docker-compose*.yml
Dockerfile*

# OS files
.DS_Store
Thumbs.db
```

---

## Docker with FastAPI

### Complete Example

```dockerfile
# Dockerfile
FROM python:3.12-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```yaml
# docker-compose.yml
version: "3.8"

services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql+asyncpg://postgres:password@db:5432/myapp
      - REDIS_URL=redis://redis:6379
      - SECRET_KEY=${SECRET_KEY}
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: myapp
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

  celery:
    build: .
    command: celery -A app.celery_app worker --loglevel=info
    environment:
      - DATABASE_URL=postgresql+asyncpg://postgres:password@db:5432/myapp
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

volumes:
  postgres_data:
  redis_data:
```

### Development Setup

```yaml
# docker-compose.dev.yml
version: "3.8"

services:
  api:
    build:
      context: .
      dockerfile: Dockerfile.dev
    ports:
      - "8000:8000"
    volumes:
      - .:/app
    environment:
      - DEBUG=true
      - DATABASE_URL=postgresql+asyncpg://postgres:password@db:5432/myapp
    command: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

```dockerfile
# Dockerfile.dev
FROM python:3.12-slim

WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends gcc && \
    rm -rf /var/lib/apt/lists/*

COPY requirements*.txt .
RUN pip install --no-cache-dir -r requirements.txt

EXPOSE 8000
```

---

## Exercises

### Exercise 1: Dockerize a Python App

Create a Dockerfile for a simple Flask or FastAPI application. Test it locally with `docker build` and `docker run`.

### Exercise 2: Multi-Container App

Create a `docker-compose.yml` with a FastAPI app, PostgreSQL database, and Redis cache.

### Exercise 3: Multi-Stage Build

Convert a Dockerfile to use multi-stage builds. Compare the final image sizes.

### Exercise 4: Development Environment

Create a `docker-compose.dev.yml` with hot-reloading, volume mounts, and debug mode.

### Exercise 5: Production Optimization

Optimize a Dockerfile for production:
- Use slim base image
- Implement multi-stage build
- Add `.dockerignore`
- Run as non-root user
- Add health check

---

[Next → CI/CD and Production Deployment](./02-cicd-production.md)
