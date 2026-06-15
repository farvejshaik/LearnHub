# Supabase Complete

> Backend-as-a-Service with Supabase: Auth, Database, Realtime, Storage.

**Phase:** 4 - Security | **Time:** 1 week

[Back to Index](../../README.md) | [Previous: Authentication](../08-authentication/README.md) | [Next: Docker](../10-docker/README.md)

---

## Table of Contents

- [What is Supabase?](#what-is-supabase)
- [Supabase vs Custom Backend](#supabase-vs-custom-backend)
- [When to Use Supabase](#when-to-use-supabase)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## What is Supabase?

Supabase is an open-source Firebase alternative built on PostgreSQL.

```
Supabase Stack:
┌─────────────────────────────────────────────────────────┐
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  PostgreSQL  │  │  Auth        │  │  Storage     │  │
│  │  Database    │  │  (GoTrue)    │  │  (S3-based)  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Realtime    │  │  Edge        │  │  Auto REST   │  │
│  │  WebSockets  │  │  Functions   │  │  API         │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Supabase vs Custom Backend

| Feature | Supabase | Custom Backend |
|---------|----------|----------------|
| **Setup Time** | Minutes | Days/Weeks |
| **Control** | Less control | Full control |
| **Best For** | MVPs, rapid prototyping | Complex requirements |
| **Cost** | Free tier → Paid | Server costs |

## When to Use Supabase

```
Use Supabase when:                    Use Custom Backend when:
├── Building MVPs quickly             ├── Complex business logic
├── Small to medium projects          ├── Need full control
├── Realtime features needed          ├── Advanced auth requirements
├── Limited backend experience        ├── Microservices architecture
└── Cost-conscious                    └── Maximum performance
```

## Exercises

1. Set up Supabase and create a table.
2. Implement authentication using Supabase Auth.
3. Add realtime subscriptions.
4. Build file upload with Supabase Storage.
5. Implement Row Level Security policies.

## Interview Questions

1. **What is Supabase and how does it work?**
2. **When would you choose Supabase over a custom backend?**
3. **What is Row Level Security?**
4. **How does Supabase handle realtime?**
5. **What are the limitations of Supabase?**

---

> **Next:** [Docker Complete](../10-docker/README.md) — Containerize your apps
