# Security

> OWASP Top 10, XSS, CSRF, SQL Injection, Rate Limiting, Helmet, CORS.

**Phase:** 6 - Production | **Time:** 1 week

[Back to Index](../../README.md) | [Previous: Interview Prep](../16-interview-prep/README.md) | [Next: Best Practices](../18-best-practices/README.md)

---

## Table of Contents

- [OWASP Top 10](#owasp-top-10)
- [Security Implementations](#security-implementations)
- [XSS Prevention](#xss-prevention)
- [SQL Injection Prevention](#sql-injection-prevention)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## OWASP Top 10

```
┌─────────────────────────────────────────────────────────┐
│                   OWASP Top 10 (2021)                    │
├──────┬──────────────────────────┬────────────────────────┤
│ Rank │ Vulnerability            │ Prevention             │
├──────┼──────────────────────────┼────────────────────────┤
│ A01  │ Broken Access Control    │ RBAC, deny by default  │
│ A02  │ Cryptographic Failures   │ TLS, encrypt at rest   │
│ A03  │ Injection                │ Parameterized queries  │
│ A04  │ Insecure Design          │ Threat modeling        │
│ A05  │ Security Misconfiguration│ Hardening, defaults    │
│ A06  │ Vulnerable Components    │ Dependency scanning    │
│ A07  │ Auth Failures            │ MFA, rate limiting     │
│ A08  │ Data Integrity Failures  │ Signing, CI/CD security│
│ A09  │ Logging Failures         │ Audit logs, monitoring │
│ A10  │ SSRF                     │ Input validation      │
└──────┴──────────────────────────┴────────────────────────┘
```

## Security Implementations

```typescript
// Helmet - Security headers
import helmet from 'helmet';
app.use(helmet());

// CORS
import cors from 'cors';
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));

// Rate Limiting
import rateLimit from 'express-rate-limit';
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

// Input Validation with Zod
import { z } from 'zod';
const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain uppercase, lowercase, and number'
  ),
});
```

## XSS Prevention

```typescript
// Never trust user input
// Bad: Direct HTML rendering
res.send(`<h1>${userInput}</h1>`);

// Good: Sanitize input
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(userInput);

// Good: Use JSON responses
res.json({ data: userInput });
```

## SQL Injection Prevention

```typescript
// Bad: String concatenation
const query = `SELECT * FROM users WHERE email = '${email}'`;

// Good: Parameterized queries (Prisma handles this)
const user = await prisma.user.findUnique({
  where: { email: email },
});
```

## Exercises

1. Implement helmet middleware.
2. Configure CORS properly.
3. Build rate limiter for auth endpoints.
4. Add input validation with Zod.
5. Audit a codebase for security vulnerabilities.

## Interview Questions

1. **What is XSS and how do you prevent it?**
2. **What is CSRF and how do you prevent it?**
3. **What is SQL Injection?**
4. **How do you secure API keys?**
5. **What is the principle of least privilege?**

---

> **Next:** [Best Practices](../18-best-practices/README.md) — SOLID, DRY, KISS
