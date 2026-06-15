# Production Projects

> Build 10 complete production-grade backend systems.

**Phase:** 7 - Mastery | **Time:** 8 weeks

[Back to Index](../../README.md) | [Previous: System Design](../14-system-design/README.md) | [Next: Interview Prep](../16-interview-prep/README.md)

---

## Table of Contents

- [Project 1: Authentication API](#project-1-authentication-api)
- [Project 2: Task Management System](#project-2-task-management-system)
- [Project 3: Learning Management System](#project-3-learning-management-system-lms)
- [Project 4: E-Commerce Backend](#project-4-e-commerce-backend)
- [Project 5: Real-Time Chat Backend](#project-5-real-time-chat-backend)
- [Project 6: AI SaaS Backend](#project-6-ai-saas-backend)
- [Project 7: GitHub Analyzer](#project-7-github-repository-analyzer)
- [Project 8: Job Portal](#project-8-job-portal-backend)
- [Project 9: Video Meeting Backend](#project-9-video-meeting-backend)
- [Project 10: Microservices E-Commerce](#project-10-microservices-e-commerce)

---

## Project 1: Authentication API

```
Features:
├── Register with email verification
├── Login with JWT (access + refresh tokens)
├── Google OAuth
├── Forgot/Reset password
├── Role-based access control
└── Rate limiting

Database Schema:
┌──────────────┐    ┌──────────────────┐    ┌──────────────┐
│    Users     │    │ RefreshTokens    │    │ EmailTokens  │
├──────────────┤    ├──────────────────┤    ├──────────────┤
│ id           │    │ id               │    │ id           │
│ name         │    │ token            │    │ token        │
│ email        │    │ userId (FK)      │    │ userId (FK)  │
│ passwordHash │    │ expiresAt        │    │ type         │
│ role         │    └──────────────────┘    │ expiresAt    │
│ isVerified   │                            └──────────────┘
└──────────────┘

API Endpoints:
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/auth/verify/:token
GET    /api/auth/google
```

## Project 2: Task Management System

```
Features:
├── CRUD tasks with priorities
├── Assign tasks to users
├── Task statuses (todo, in-progress, done)
├── Due dates and reminders
├── File attachments
├── Activity log
└── Team workspaces

Database Schema:
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│    Users     │    │   Workspaces │    │    Tasks     │
├──────────────┤    ├──────────────┤    ├──────────────┤
│ id           │←──→│ id           │←──→│ id           │
│ name         │    │ name         │    │ title        │
│ email        │    │ ownerId (FK) │    │ status       │
│ passwordHash │    └──────────────┘    │ priority     │
└──────────────┘                        │ assigneeId   │
                                        │ dueDate      │
┌──────────────┐    ┌──────────────┐    │ workspaceId  │
│   Comments   │    │  Attachments │    └──────────────┘
├──────────────┤    ├──────────────┤
│ id           │    │ id           │
│ content      │    │ filename     │
│ authorId(FK) │    │ url          │
│ taskId (FK)  │    │ taskId (FK)  │
└──────────────┘    └──────────────┘
```

## Project 3: Learning Management System (LMS)

```
Features:
├── Course creation and management
├── Video upload and streaming
├── Progress tracking
├── Quizzes and assignments
├── Certificates
├── Payments (Stripe)
└── Notifications

Database Schema:
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Courses    │    │  Sections    │    │   Lessons    │
├──────────────┤    ├──────────────┤    ├──────────────┤
│ id           │←──→│ id           │←──→│ id           │
│ title        │    │ title        │    │ title        │
│ description  │    │ courseId(FK) │    │ videoUrl     │
│ instructorId │    │ order        │    │ duration     │
│ price        │    └──────────────┘    │ sectionId(FK)│
└──────────────┘                        └──────────────┘
```

## Project 4: E-Commerce Backend

```
Features:
├── Product catalog with categories
├── Shopping cart
├── Order management
├── Payment processing (Stripe)
├── Inventory management
├── Reviews and ratings
├── Search and filtering
└── Admin dashboard API

Database Schema:
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  Products    │    │  Categories  │    │    Orders    │
├──────────────┤    ├──────────────┤    ├──────────────┤
│ id           │    │ id           │    │ id           │
│ name         │    │ name         │    │ userId (FK)  │
│ price        │    │ parentId(FK) │    │ status       │
│ stock        │    └──────────────┘    │ total        │
│ categoryId   │                        │ paymentId    │
└──────────────┘    ┌──────────────┐    └──────────────┘
                    │  OrderItems  │
┌──────────────┐    ├──────────────┤    ┌──────────────┐
│  CartItems   │    │ orderId(FK)  │    │   Reviews    │
├──────────────┤    │ productId(FK)│    ├──────────────┤
│ userId (FK)  │    │ quantity     │    │ rating       │
│ productId(FK)│    │ price        │    │ comment      │
│ quantity     │    └──────────────┘    └──────────────┘
└──────────────┘
```

## Project 5: Real-Time Chat Backend

```
Features:
├── One-on-one messaging
├── Group chats
├── Message history
├── Online status
├── Typing indicators
├── Read receipts
├── File sharing
└── Push notifications

WebSocket Events:
├── message:send, message:new, message:read
├── conversation:join
├── user:typing, user:status
```

## Project 6-10: Advanced Projects

| # | Project | Key Features | Complexity |
|---|---------|--------------|------------|
| 6 | AI SaaS Backend | API keys, usage tracking, streaming, billing | High |
| 7 | GitHub Analyzer | GitHub API, repo analysis, contributor stats | Medium |
| 8 | Job Portal | Job listings, applications, matching, notifications | High |
| 9 | Video Meeting | WebRTC, signaling server, recording, screenshare | Very High |
| 10 | Microservices E-Commerce | Service mesh, event sourcing, saga pattern | Very High |

---

> **Next:** [Interview Preparation](../16-interview-prep/README.md) — 200 interview questions