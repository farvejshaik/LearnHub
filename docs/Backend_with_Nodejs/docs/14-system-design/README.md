# System Design

> Scalability, Load Balancing, Caching, Redis, Rate Limiting, Message Queues.

**Phase:** 6 - Production | **Time:** 1 week

[Back to Index](../../README.md) | [Previous: Deployment](../13-deployment/README.md) | [Next: Projects](../15-projects/README.md)

---

## Table of Contents

- [Scalability](#scalability)
- [Load Balancing](#load-balancing)
- [Caching](#caching)
- [Redis Caching](#redis-caching)
- [Rate Limiting](#rate-limiting)
- [Message Queues](#message-queues)
- [CDN](#cdn)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## Scalability

```
Vertical Scaling (Scale Up)         Horizontal Scaling (Scale Out)
┌──────────────────────┐           ┌──────────────────────┐
│   Bigger Server      │           │  ┌──────┐ ┌──────┐  │
│   CPU: 64 cores      │           │  │Server│ │Server│  │
│   RAM: 256 GB        │           │  └──────┘ └──────┘  │
│   $$$$$$$$           │           │  ┌──────┐ ┌──────┐  │
│   Limited by hardware│           │  │Server│ │Server│  │
└──────────────────────┘           │  └──────┘ └──────┘  │
                                   │   Scales horizontally│
                                   └──────────────────────┘
```

## Load Balancing

```
                    ┌─────────────────────┐
                    │   Load Balancer     │
                    └──────────┬──────────┘
              ┌────────────────┼────────────────┐
        ┌─────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐
        │  Server 1 │  │  Server 2 │  │  Server 3 │
        └───────────┘  └───────────┘  └───────────┘

Algorithms: Round Robin, Least Connections, IP Hash, Weighted
```

## Caching

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │ ──→ │  Cache   │ ──→ │  Server  │ ──→ │ Database │
│          │ ←── │ (Redis)  │ ←── │          │ ←── │          │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                 HIT: Return      MISS: Query
```

## Redis Caching

```typescript
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

function cacheMiddleware(ttl = 300) {
  return async (req, res, next) => {
    const key = `cache:${req.originalUrl}`;
    const cached = await redis.get(key);
    if (cached) return res.json(JSON.parse(cached));
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      redis.setex(key, ttl, JSON.stringify(body));
      return originalJson(body);
    };
    next();
  };
}

app.get('/api/posts', cacheMiddleware(300), getPosts);
```

## Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests',
});

app.use('/api/', limiter);
```

## Message Queues

```
┌──────────┐     ┌──────────┐     ┌──────────┐
│ Producer │ ──→ │  Queue   │ ──→ │ Consumer │
│ (API)    │     │ (Redis)  │     │ (Worker) │
└──────────┘     └──────────┘     └──────────┘

Use Cases: Email sending, Image processing, Reports
```

## CDN

```
Without CDN: 5000km to server
With CDN: 50km to edge, cache miss goes to origin
```

## Exercises

1. Implement Redis caching for API responses.
2. Build a rate limiter with Redis.
3. Set up load balancing with Nginx.
4. Design a URL shortener system.
5. Design a notification system.

## Interview Questions

1. **How would you design a URL shortener?**
2. **How do you handle high traffic?**
3. **What is a reverse proxy?**
4. **How do you scale a database?**
5. **Explain CAP theorem with examples.**

---

> **Next:** [Production Projects](../15-projects/README.md) — Build 10 complete projects
