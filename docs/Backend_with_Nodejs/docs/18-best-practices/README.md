# Best Practices

> SOLID Principles, DRY, KISS, YAGNI, Logging, Error Handling, Performance.

**Phase:** 6 - Production | **Time:** 1 week

[Back to Index](../../README.md) | [Previous: Security](../17-security/README.md) | [Next: Timeline](../19-timeline/README.md)

---

## Table of Contents

- [SOLID Principles](#solid-principles)
- [Clean Code Rules](#clean-code-rules)
- [Error Handling](#error-handling-best-practices)
- [Logging](#logging-best-practices)
- [Performance](#performance-optimization)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## SOLID Principles

```
S - Single Responsibility   Each module does ONE thing
O - Open/Closed            Open for extension, closed for modification
L - Liskov Substitution    Subtypes must be substitutable
I - Interface Segregation  Many specific interfaces over general
D - Dependency Inversion    Depend on abstractions, not concretions
```

## Clean Code Rules

```
1. Meaningful Names
   ✗ const d = new Date();
   ✓ const currentDate = new Date();

2. Small Functions
   ✗ function handleEverything() { /* 200 lines */ }
   ✓ function validateInput() { ... }
   ✓ function processPayment() { ... }

3. DRY (Don't Repeat Yourself)
   ✗ Copy-pasted validation in 5 places
   ✓ Single validation function used everywhere

4. KISS (Keep It Simple, Stupid)
   ✗ Complex regex for email validation
   ✓ Simple, readable validation

5. YAGNI (You Aren't Gonna Need It)
   ✗ Building for future requirements you don't have
   ✓ Build what's needed now
```

## Error Handling Best Practices

```typescript
class AppError extends Error {
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

app.use((err, req, res, next) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({ status: 'error', message: err.message });
  } else {
    logger.error(err);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});
```

## Logging Best Practices

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

logger.info('User registered', { userId: user.id });
logger.error('Payment failed', { orderId, error: err.message });
```

## Performance Optimization

```
Database:
├── Add indexes on frequently queried columns
├── Use EXPLAIN ANALYZE for slow queries
├── Implement connection pooling
├── Use read replicas for read-heavy workloads
└── Avoid N+1 queries

Node.js:
├── Use cluster mode for multi-core
├── Implement caching (Redis)
├── Use streams for large data
├── Compress responses (gzip)
└── Use worker threads for CPU tasks

API:
├── Implement HTTP caching headers
├── Use compression middleware
├── Minimize response payloads
├── Implement pagination
└── Use CDN for static assets
```

## Exercises

1. Refactor a large function following SRP.
2. Implement custom error classes.
3. Set up Winston logging.
4. Optimize a slow API endpoint.
5. Code review a project for SOLID violations.

## Interview Questions

1. **What are SOLID principles?**
2. **What is DRY and why is it important?**
3. **What is the difference between operational and programmer errors?**
4. **How do you log errors in production?**
5. **What are some performance optimization techniques?**

---

> **Next:** [120-Day Timeline](../19-timeline/README.md) — Complete learning schedule
