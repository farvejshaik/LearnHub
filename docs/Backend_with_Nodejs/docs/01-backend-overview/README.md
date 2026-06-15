# Backend Engineering Overview

> What is Backend Development, Architecture, Career Roadmap, and Core Concepts.

**Phase:** 1 - Foundation | **Time:** 2h

[Back to Index](../../README.md) | [Next: Roadmap](../02-roadmap/README.md)

---

## Table of Contents

- [What is Backend Development?](#what-is-backend-development)
- [Backend Responsibilities](#backend-responsibilities)
- [Backend Architecture](#backend-architecture)
- [Request Lifecycle](#request-lifecycle)
- [Monolith vs Microservices](#monolith-vs-microservices)
- [REST vs GraphQL](#rest-vs-graphql)
- [Backend Career Roadmap](#backend-career-roadmap)

---

## What is Backend Development?

Backend development is building the server-side logic, databases, and infrastructure that power web applications. While the frontend is what users see, the backend is everything they don't — the engine that processes requests, stores data, enforces rules, and returns responses.

```
Frontend (What Users See)          Backend (What Powers Everything)
┌─────────────────────┐           ┌─────────────────────────────────┐
│                     │           │                                 │
│   Browser / App     │  ──→      │   API Server                   │
│                     │  HTTP     │   ┌─────────┐  ┌──────────┐   │
│   HTML / CSS / JS   │  ←──     │   │ Routes  │  │ Middleware│   │
│                     │  JSON     │   └────┬────┘  └──────────┘   │
│                     │           │        │                       │
│                     │           │   ┌────▼────┐  ┌──────────┐   │
│                     │           │   │Controller│ │ Service  │   │
│                     │           │   └────┬────┘  └────┬─────┘   │
│                     │           │        │            │          │
│                     │           │   ┌────▼────────────▼─────┐   │
│                     │           │   │      Database          │   │
│                     │           │   │   PostgreSQL / Redis   │   │
│                     │           │   └───────────────────────┘   │
└─────────────────────┘           └─────────────────────────────────┘
```

## Backend Responsibilities

| Responsibility | Description | Example |
|----------------|-------------|---------|
| **Request Handling** | Receive and process HTTP requests | GET /api/users returns user list |
| **Business Logic** | Implement application rules | "Users can only delete their own posts" |
| **Data Storage** | Persist and retrieve data | Save user to PostgreSQL |
| **Authentication** | Verify user identity | Check JWT token validity |
| **Authorization** | Control access levels | Admin vs regular user permissions |
| **Validation** | Ensure data integrity | Email must be valid format |
| **Security** | Protect against attacks | Rate limiting, CORS, helmet |
| **Performance** | Optimize response time | Caching, indexing, compression |
| **Logging** | Record system activity | Log errors, access logs |
| **Integration** | Connect external services | Send emails, payment processing |

## Backend Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                                 │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│   │  Web App │  │ Mobile   │  │ Desktop  │  │  IoT     │         │
│   └─────┬────┘  └─────┬────┘  └─────┬────┘  └─────┬────┘         │
│         └──────────────┴──────────────┴──────────────┘             │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ HTTP / HTTPS
┌─────────────────────────────▼───────────────────────────────────────┐
│                        API GATEWAY LAYER                            │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│   │  Rate    │  │   Auth   │  │  CORS    │  │  Load    │         │
│   │ Limiting │  │  Check   │  │  Check   │  │ Balancer │         │
│   └─────┬────┘  └─────┬────┘  └─────┬────┘  └─────┬────┘         │
│         └──────────────┴──────────────┴──────────────┘             │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────────┐
│                        APPLICATION LAYER                            │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│   │  Routes  │  │Controllers│ │ Services │  │Middleware│         │
│   └─────┬────┘  └─────┬────┘  └─────┬────┘  └─────┬────┘         │
│         └──────────────┴──────────────┴──────────────┘             │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────────┐
│                        DATA LAYER                                   │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│   │PostgreSQL│  │  Redis   │  │  S3/     │  │  Prisma  │         │
│   │ Database │  │  Cache   │  │ Storage  │  │   ORM    │         │
│   └──────────┘  └──────────┘  └──────────┘  └──────────┘         │
└─────────────────────────────────────────────────────────────────────┘
```

## Request Lifecycle

```
Client sends request
        │
        ▼
┌───────────────┐
│   DNS Lookup  │  Resolve domain to IP address
└───────┬───────┘
        │
        ▼
┌───────────────┐
│   TCP Connect │  Establish connection to server
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  TLS Handshake│  Encrypt connection (HTTPS)
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  Load Balancer│  Route to healthy server instance
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  Nginx        │  Reverse proxy, serve static files
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  Express App  │
│  ┌─────────┐  │
│  │ Middleware│  │  CORS, auth, rate limiting, logging
│  └────┬────┘  │
│       │       │
│  ┌────▼────┐  │
│  │ Router  │  │  Match URL to route handler
│  └────┬────┘  │
│       │       │
│  ┌────▼────┐  │
│  │Controller│  │  Extract data, call services
│  └────┬────┘  │
│       │       │
│  ┌────▼────┐  │
│  │ Service │  │  Business logic, validation
│  └────┬────┘  │
│       │       │
│  ┌────▼────┐  │
│  │Prisma   │  │  Database queries
│  └────┬────┘  │
│       │       │
│  ┌────▼────┐  │
│  │Response │  │  Send JSON response
│  └─────────┘  │
└───────────────┘
        │
        ▼
Client receives response
```

## Monolith vs Microservices

```
MONOLITH                              MICROSERVICES
┌──────────────────────┐             ┌──────┐ ┌──────┐ ┌──────┐
│                      │             │User  │ │Order │ │Pay   │
│   All-in-one App     │             │Svc   │ │Svc   │ │Svc   │
│                      │             └──┬───┘ └──┬───┘ └──┬───┘
│   ┌──────┐ ┌──────┐ │                │        │        │
│   │ Users│ │Orders│ │             ┌──▼────────▼────────▼──┐
│   └──┬───┘ └──┬───┘ │             │    API Gateway        │
│      │        │      │             └───────────────────────┘
│   ┌──▼────────▼──┐   │
│   │  Database     │   │             Each service has its
│   │  (Single)     │   │             own database
│   └───────────────┘   │
└──────────────────────┘             ┌──────┐ ┌──────┐ ┌──────┐
                                     │ DB 1 │ │ DB 2 │ │ DB 3 │
  One database                       └──────┘ └──────┘ └──────┘
  for everything
```

| Aspect | Monolith | Microservices |
|--------|----------|---------------|
| **Complexity** | Simple to start | Complex from day one |
| **Deployment** | Deploy whole app | Deploy individual services |
| **Scaling** | Scale everything | Scale what needs it |
| **Team Size** | Small teams | Large teams |
| **Technology** | One stack | Polyglot |
| **When to Use** | Startups, MVPs | Large scale, complex domains |

## REST vs GraphQL

```
REST API                                  GraphQL API
GET /api/users                            POST /api/graphql
GET /api/users/1                          {
GET /api/users/1/posts                      query {
GET /api/users/1/posts/1                     user(id: 1) {
                                               name
Multiple endpoints                          posts {
for different data                              title
                                                 comments {
                                                     text
                                                   }
                                                 }
                                               }
                                             }
                                         }

Multiple round trips                     Single request,
                                         exact data you need
```

| Feature | REST | GraphQL |
|---------|------|---------|
| **Endpoint** | Multiple endpoints | Single endpoint |
| **Data Fetching** | Over/under fetching | Exact data needed |
| **Versioning** | /api/v1/, /api/v2/ | Schema evolution |
| **Caching** | HTTP caching built-in | Requires implementation |
| **Learning Curve** | Lower | Higher |
| **When to Use** | Simple APIs, public APIs | Complex data requirements |

## Backend Career Roadmap

```
Junior Backend Developer (0-2 years)
├── Node.js & Express basics
├── REST API design
├── Database CRUD
├── Basic authentication
└── Git fundamentals

Mid-Level Backend Developer (2-4 years)
├── System design basics
├── Database optimization
├── Caching strategies
├── Testing practices
├── Docker basics
└── CI/CD pipelines

Senior Backend Developer (4-6 years)
├── Architecture design
├── Microservices
├── Performance optimization
├── Security hardening
├── Mentoring
└── Technical decision making

Staff/Principal Engineer (6+ years)
├── System architecture
├── Cross-team coordination
├── Technical strategy
├── Cost optimization
├── Reliability engineering
└── Innovation leadership
```

---

> **Next:** [Complete Roadmap](../02-roadmap/README.md) — Full 14-phase learning path
