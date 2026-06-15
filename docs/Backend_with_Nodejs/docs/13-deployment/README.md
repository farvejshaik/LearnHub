# Deployment

> Nginx, PM2, Docker Deployment, CI/CD with GitHub Actions.

**Phase:** 6 - Production | **Time:** 1 week

[Back to Index](../../README.md) | [Previous: Production Architecture](../12-production-architecture/README.md) | [Next: System Design](../14-system-design/README.md)

---

## Table of Contents

- [Deployment Architecture](#deployment-architecture)
- [Nginx Configuration](#nginx-configuration)
- [PM2 Configuration](#pm2-configuration)
- [GitHub Actions CI/CD](#github-actions-cicd)
- [VPS Deployment](#vps-deployment)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## Deployment Architecture

```
┌──────────────────────────────────────────────────────────┐
│  ┌─────────┐    ┌─────────┐    ┌─────────┐              │
│  │  Nginx  │ →  │  PM2    │ →  │  App    │              │
│  │ (Proxy) │    │ (Process│    │ (Node)  │              │
│  └─────────┘    └─────────┘    └────┬────┘              │
│                                     │                    │
│                              ┌──────▼──────┐            │
│                              │  PostgreSQL  │            │
│                              └─────────────┘            │
└──────────────────────────────────────────────────────────┘
```

## Nginx Configuration

```nginx
upstream node_backend {
    server localhost:3000;
    keepalive 64;
}

server {
    listen 80;
    server_name myapp.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name myapp.com;

    ssl_certificate /etc/letsencrypt/live/myapp.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/myapp.com/privkey.pem;

    gzip on;
    gzip_types text/plain application/json application/javascript text/css;

    location /api/ {
        proxy_pass http://node_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## PM2 Configuration

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'myapp',
    script: 'dist/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: { NODE_ENV: 'production', PORT: 3000 },
    max_memory_restart: '1G',
  }],
};
```

## GitHub Actions CI/CD

```yaml
name: CI/CD
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: test_db
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
        ports: ['5432:5432']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npx prisma migrate deploy
      - run: npm test

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /var/www/myapp
            git pull
            docker-compose -f docker-compose.prod.yml up -d
            npx prisma migrate deploy
```

## Exercises

1. Configure Nginx as reverse proxy.
2. Set up PM2 with clustering.
3. Create GitHub Actions workflow.
4. Deploy to a VPS.
5. Set up SSL certificates.

## Interview Questions

1. **What is a reverse proxy?**
2. **Why use PM2 over running Node.js directly?**
3. **How does CI/CD improve development workflow?**
4. **What is blue-green deployment?**
5. **How do you handle zero-downtime deployments?**

---

> **Next:** [System Design](../14-system-design/README.md) — Scalability and architecture
