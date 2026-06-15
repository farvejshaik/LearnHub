# CI/CD and Production Deployment

> Automate testing and deployment

**Level:** Advanced | **Time:** 4h

[Back to Index](../README.md) | [Previous: Docker](./01-docker-containers.md)

---

## Table of Contents

- [Nginx Configuration](#nginx-configuration)
- [SSL/TLS Certificates](#ssltls-certificates)
- [GitHub Actions](#github-actions)
- [VPS Deployment](#vps-deployment)
- [Environment Variables in Production](#environment-variables-in-production)
- [Database Migrations in Production](#database-migrations-in-production)
- [Monitoring and Logging](#monitoring-and-logging)
- [Deployment Checklist](#deployment-checklist)
- [Exercises](#exercises)

---

## Nginx Configuration

### Reverse Proxy

```nginx
# /etc/nginx/sites-available/myapp
server {
    listen 80;
    server_name myapp.com www.myapp.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name myapp.com www.myapp.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/myapp.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/myapp.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Gzip Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    gzip_min_length 1000;

    # Proxy to FastAPI
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_redirect off;
    }

    # WebSocket support
    location /ws {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400;
    }

    # Static files
    location /static {
        alias /var/www/myapp/static;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Health check
    location /health {
        proxy_pass http://127.0.0.1:8000;
        access_log off;
    }
}
```

### Load Balancing

```nginx
upstream backend {
    # Round Robin (default)
    server 127.0.0.1:8000;
    server 127.0.0.1:8001;
    server 127.0.0.1:8002;

    # Least connections
    # least_conn;

    # IP hash (sticky sessions)
    # ip_hash;

    # Weighted
    # server 127.0.0.1:8000 weight=3;
    # server 127.0.0.1:8001 weight=1;

    keepalive 32;
}

server {
    listen 80;
    server_name myapp.com;

    location / {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
    }
}
```

### Rate Limiting

```nginx
# Define rate limit zones
http {
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;
}

server {
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://backend;
    }

    location /auth/login {
        limit_req zone=login burst=3 nodelay;
        proxy_pass http://backend;
    }
}
```

---

## SSL/TLS Certificates

### Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt update
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d myapp.com -d www.myapp.com

# Auto-renewal (usually automatic)
sudo certbot renew --dry-run

# Check renewal timer
sudo systemctl status certbot.timer
```

### Manual SSL Configuration

```bash
# Generate self-signed certificate (development only)
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/ssl/private/myapp.key \
    -out /etc/ssl/certs/myapp.crt

# Generate CSR for production
openssl req -new -newkey rsa:2048 -nodes \
    -keyout myapp.key -out myapp.csr
```

### SSL with Docker

```yaml
# docker-compose.yml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./certs:/etc/nginx/certs
      - certbot-webroot:/var/www/certbot

  certbot:
    image: certbot/certbot
    volumes:
      - certbot-webroot:/var/www/certbot
      - ./certs:/etc/letsencrypt
    command: certonly --webroot -w /var/www/certbot -d myapp.com

volumes:
  certbot-webroot:
```

---

## GitHub Actions

### Test Workflow

```yaml
# .github/workflows/test.yml
name: Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: password
          POSTGRES_DB: test_db
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"

      - name: Cache pip
        uses: actions/cache@v4
        with:
          path: ~/.cache/pip
          key: ${{ runner.os }}-pip-${{ hashFiles('requirements.txt') }}

      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install -r requirements.txt
          pip install -r requirements-dev.txt

      - name: Lint with ruff
        run: ruff check .

      - name: Type check with mypy
        run: mypy .

      - name: Run tests
        env:
          DATABASE_URL: postgresql://postgres:password@localhost:5432/test_db
          REDIS_URL: redis://localhost:6379
        run: pytest --cov=. --cov-report=xml

      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          file: ./coverage.xml
```

### Deploy Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    needs: [test]

    steps:
      - uses: actions/checkout@v4

      - name: Deploy to VPS
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /opt/myapp
            git pull origin main
            docker-compose -f docker-compose.prod.yml build
            docker-compose -f docker-compose.prod.yml up -d
            docker-compose -f docker-compose.prod.yml exec api alembic upgrade head
            docker system prune -f

      - name: Notify success
        if: success()
        run: echo "Deployed successfully"

      - name: Notify failure
        if: failure()
        run: echo "Deployment failed"
```

### Build and Push Docker Image

```yaml
# .github/workflows/docker.yml
name: Docker Build

on:
  push:
    tags:
      - "v*"

jobs:
  docker:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: myuser/myapp
          tags: |
            type=semver,pattern={{version}}
            type=semver,pattern={{major}}.{{minor}}

      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

---

## VPS Deployment

### Server Setup (Ubuntu 22.04)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt install docker-compose-plugin

# Install Nginx
sudo apt install nginx

# Configure firewall
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### Deploy Application

```bash
# Clone repository
cd /opt
sudo git clone https://github.com/user/myapp.git
sudo chown -R $USER:$USER myapp
cd myapp

# Create environment file
cp .env.example .env
nano .env  # Configure production values

# Build and start
docker compose -f docker-compose.prod.yml up -d --build

# Run migrations
docker compose -f docker-compose.prod.yml exec api alembic upgrade head

# View logs
docker compose -f docker-compose.prod.yml logs -f
```

### Production Compose File

```yaml
# docker-compose.prod.yml
version: "3.8"

services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf
      - ./certs:/etc/letsencrypt
      - static_files:/app/static
    depends_on:
      - api

  api:
    build: .
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - SECRET_KEY=${SECRET_KEY}
      - ENVIRONMENT=production
    volumes:
      - static_files:/app/static
    restart: unless-stopped
    deploy:
      replicas: 3
      restart_policy:
        condition: on-failure

  worker:
    build: .
    command: celery -A app.celery_app worker --loglevel=info --concurrency=4
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    restart: unless-stopped

  beat:
    build: .
    command: celery -A app.celery_app beat --loglevel=info
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  static_files:
```

---

## Environment Variables in Production

### Using `.env` Files

```bash
# .env (DO NOT commit to git)
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/myapp
REDIS_URL=redis://localhost:6379
SECRET_KEY=your-super-secret-key
JWT_SECRET_KEY=your-jwt-secret
DEBUG=false
ENVIRONMENT=production
ALLOWED_HOSTS=myapp.com,www.myapp.com
CORS_ORIGINS=["https://myapp.com"]
```

### Using Systemd

```ini
# /etc/systemd/system/myapp.service
[Unit]
Description=MyApp API
After=network.target

[Service]
User=deploy
WorkingDirectory=/opt/myapp
EnvironmentFile=/opt/myapp/.env
ExecStart=/opt/myapp/venv/bin/uvicorn app:app --host 0.0.0.0 --port 8000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable myapp
sudo systemctl start myapp
sudo systemctl status myapp
```

### Secrets Management

```python
# Using pydantic-settings
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    REDIS_URL: str
    SECRET_KEY: str
    DEBUG: bool = False

    class Config:
        env_file = ".env"
```

```bash
# Using Docker secrets
docker secret create db_password db_password.txt
```

```yaml
# docker-compose.yml
services:
  api:
    secrets:
      - db_password

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

---

## Database Migrations in Production

### Alembic Workflow

```bash
# Generate migration
alembic revision --autogenerate -m "add users table"

# Apply migrations
alembic upgrade head

# Rollback one step
alembic downgrade -1

# View current version
alembic current

# View migration history
alembic history
```

### Auto-Migrate in Deployment

```bash
#!/bin/bash
# deploy.sh

set -e

echo "Pulling latest changes..."
git pull origin main

echo "Building Docker images..."
docker compose -f docker-compose.prod.yml build

echo "Running database migrations..."
docker compose -f docker-compose.prod.yml exec -T api alembic upgrade head

echo "Restarting services..."
docker compose -f docker-compose.prod.yml up -d

echo "Cleaning up..."
docker system prune -f

echo "Deployment complete!"
```

### Migration Safety

```python
# Always write reversible migrations
def upgrade():
    op.add_column("users", sa.Column("phone", sa.String(20)))

def downgrade():
    op.drop_column("users", "phone")
```

---

## Monitoring and Logging

### Structured Logging

```python
import logging
import json
from datetime import datetime

class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno,
        }

        if hasattr(record, "request_id"):
            log_entry["request_id"] = record.request_id

        if record.exc_info:
            log_entry["exception"] = self.formatException(record.exc_info)

        return json.dumps(log_entry)

# Setup
logger = logging.getLogger("app")
handler = logging.StreamHandler()
handler.setFormatter(JSONFormatter())
logger.addHandler(handler)
logger.setLevel(logging.INFO)
```

### Health Check Endpoint

```python
from fastapi import FastAPI
from sqlalchemy import text

app = FastAPI()

@app.get("/health")
async def health_check(db: AsyncSession = Depends(get_db)):
    checks = {}

    # Database check
    try:
        await db.execute(text("SELECT 1"))
        checks["database"] = "healthy"
    except Exception:
        checks["database"] = "unhealthy"

    # Redis check
    try:
        await redis.ping()
        checks["redis"] = "healthy"
    except Exception:
        checks["redis"] = "unhealthy"

    status = "healthy" if all(v == "healthy" for v in checks.values()) else "degraded"

    return {
        "status": status,
        "checks": checks,
        "version": os.getenv("APP_VERSION", "unknown"),
    }
```

### Prometheus Metrics

```python
from prometheus_client import Counter, Histogram, generate_latest
from fastapi import Request, Response

REQUEST_COUNT = Counter(
    "http_requests_total",
    "Total HTTP requests",
    ["method", "endpoint", "status"]
)

REQUEST_LATENCY = Histogram(
    "http_request_duration_seconds",
    "HTTP request latency",
    ["method", "endpoint"]
)

@app.middleware("http")
async def metrics_middleware(request: Request, call_next):
    method = request.method
    path = request.url.path

    REQUEST_LATENCY.labels(method=method, endpoint=path).time()

    response = await call_next(request)

    REQUEST_COUNT.labels(
        method=method,
        endpoint=path,
        status=response.status_code
    ).inc()

    return response

@app.get("/metrics")
async def metrics():
    return Response(
        content=generate_latest(),
        media_type="text/plain"
    )
```

---

## Deployment Checklist

### Pre-Deployment

- [ ] All tests passing
- [ ] Linting passes (ruff, mypy)
- [ ] No hardcoded secrets
- [ ] Environment variables configured
- [ ] Database migrations ready
- [ ] Docker image builds successfully
- [ ] `.dockerignore` configured

### Security

- [ ] HTTPS enabled
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] SQL injection protection
- [ ] Input validation
- [ ] Authentication tested
- [ ] Dependencies updated

### Performance

- [ ] Database indexes added
- [ ] Connection pooling configured
- [ ] Caching strategy implemented
- [ ] Static file caching
- [ ] Gzip compression enabled
- [ ] Load balancer configured

### Monitoring

- [ ] Health check endpoint
- [ ] Structured logging
- [ ] Error tracking (Sentry)
- [ ] Metrics collection
- [ ] Alert rules configured
- [ ] Log aggregation

### Post-Deployment

- [ ] Smoke tests pass
- [ ] Health checks healthy
- [ ] Error rates normal
- [ ] Response times acceptable
- [ ] Database connections stable
- [ ] Memory usage normal

---

## Exercises

### Exercise 1: GitHub Actions

Create a GitHub Actions workflow that:
- Runs tests on push
- Lints with ruff
- Type checks with mypy
- Builds Docker image

### Exercise 2: Nginx Configuration

Configure Nginx as a reverse proxy with:
- SSL termination
- Rate limiting
- WebSocket support
- Static file serving

### Exercise 3: Full Deployment

Deploy a FastAPI application to a VPS with:
- Docker Compose
- Nginx reverse proxy
- Let's Encrypt SSL
- PostgreSQL database

### Exercise 4: Monitoring Setup

Add monitoring to your application:
- Structured JSON logging
- Health check endpoint
- Prometheus metrics
- Error tracking

### Exercise 5: CI/CD Pipeline

Create a complete CI/CD pipeline with:
- Test stage
- Build stage
- Deploy stage
- Rollback capability

---

[Next → System Design](../11-system-design/README.md)
