# Docker Complete

> Containerize Node.js apps: Dockerfile, Compose, Volumes, Networks.

**Phase:** 5 - DevOps | **Time:** 2 weeks

[Back to Index](../../README.md) | [Previous: Supabase](../09-supabase/README.md) | [Next: Testing](../11-testing/README.md)

---

## Table of Contents

- [What is Docker?](#what-is-docker)
- [Docker Architecture](#docker-architecture)
- [Dockerfile](#dockerfile)
- [Docker Compose](#docker-compose)
- [Docker Commands](#docker-commands)
- [Volumes & Data Persistence](#volumes--data-persistence)
- [Multi-Stage Builds](#multi-stage-builds)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## What is Docker?

Docker packages applications into containers — isolated environments with everything needed to run.

```
Without Docker                         With Docker
┌──────────────────────┐              ┌──────────────────────┐
│ Conflicting versions │              │ ┌──────────────┐     │
│ "Works on my machine"│              │ │ App A (Node) │     │
│ Deployment nightmare │              │ └──────────────┘     │
└──────────────────────┘              │ ┌──────────────┐     │
                                      │ │ App B (Node) │     │
                                      │ └──────────────┘     │
                                      │ Isolated, reproducible│
                                      └──────────────────────┘
```

## Docker Architecture

```
┌──────────────────────────────────────────────────┐
│                Docker Host                        │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐ │
│  │ Container  │  │ Container  │  │ Container  │ │
│  │ (App A)    │  │ (App B)    │  │ (Postgres) │ │
│  └────────────┘  └────────────┘  └────────────┘ │
│                                                  │
│  ┌─────────────────────────────────────────────┐ │
│  │              Docker Network                  │ │
│  └─────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────┘
```

## Dockerfile

```dockerfile
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app
COPY --from=base /app/dist ./dist
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/package.json ./
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --spider http://localhost:3000/health || exit 1
CMD ["node", "dist/server.js"]
```

## Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/myapp
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_DB=myapp
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

## Docker Commands

```bash
docker build -t myapp:latest .
docker run -p 3000:3000 myapp:latest
docker ps
docker stop <container_id>
docker logs <container_id>
docker exec -it <container_id> sh
docker-compose up -d
docker-compose down
docker-compose logs -f
```

## Multi-Stage Builds

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
# Result: ~150MB vs ~1GB
```

## Exercises

1. Create a Dockerfile for an Express.js app.
2. Set up Docker Compose with Node.js + PostgreSQL + Redis.
3. Implement health checks.
4. Create a multi-stage build.
5. Set up volume mounts for database persistence.

## Interview Questions

1. **What is the difference between an image and a container?**
2. **Why use multi-stage builds?**
3. **How do containers communicate in Docker Compose?**
4. **What is the difference between CMD and ENTRYPOINT?**
5. **How do you handle secrets in Docker?**

---

> **Next:** [Testing Complete](../11-testing/README.md) — Test your applications
