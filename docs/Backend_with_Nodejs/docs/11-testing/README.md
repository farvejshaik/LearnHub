# Testing Complete

> Unit tests, integration tests, API tests with Jest and Supertest.

**Phase:** 5 - DevOps | **Time:** 1 week

[Back to Index](../../README.md) | [Previous: Docker](../10-docker/README.md) | [Next: Production Architecture](../12-production-architecture/README.md)

---

## Table of Contents

- [Testing Pyramid](#testing-pyramid)
- [Jest Setup](#jest-setup)
- [Unit Testing](#unit-testing)
- [Integration Testing](#integration-testing-with-supertest)
- [Mocking](#mocking)
- [Test Coverage](#test-coverage)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## Testing Pyramid

```
                    ┌──────────┐
                    │  E2E     │  Few, slow, expensive
                    │  Tests   │
                    └──────────┘
                  ┌──────────────┐
                  │ Integration  │  Moderate
                  │   Tests      │
                  └──────────────┘
              ┌──────────────────────┐
              │      Unit Tests      │  Many, fast, cheap
              └──────────────────────┘
```

## Jest Setup

```bash
npm install --save-dev jest @types/jest ts-jest
npx ts-jest config:init
```

## Unit Testing

```typescript
import { hashPassword, comparePassword } from '../password';

describe('Password Utils', () => {
  it('should hash a password', async () => {
    const hash = await hashPassword('mypassword');
    expect(hash).toBeDefined();
    expect(hash).not.toBe('mypassword');
  });

  it('should return true for correct password', async () => {
    const hash = await hashPassword('mypassword');
    const result = await comparePassword('mypassword', hash);
    expect(result).toBe(true);
  });
});
```

## Integration Testing with Supertest

```typescript
import request from 'supertest';
import { app } from '../app';

describe('POST /api/auth/register', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'test@example.com', password: 'Password1!' });
    expect(res.status).toBe(201);
  });

  it('should return 409 for duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'test@example.com', password: 'Password1!' });
    expect(res.status).toBe(409);
  });
});
```

## Mocking

```typescript
jest.mock('../services/email', () => ({
  sendEmail: jest.fn().mockResolvedValue(true),
}));

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    user: { findUnique: jest.fn(), create: jest.fn() },
  })),
}));
```

## Test Coverage

```bash
npm test -- --coverage
# Target: 80%+ across statements, branches, functions, lines
```

## Exercises

1. Write unit tests for validation functions.
2. Write integration tests for auth endpoints.
3. Mock external services (email, payment).
4. Achieve 80% test coverage.
5. Write tests for database queries.

## Interview Questions

1. **What is the testing pyramid?**
2. **What is the difference between unit and integration tests?**
3. **How do you mock external services?**
4. **What is test coverage and why does it matter?**
5. **When should you write E2E tests?**

---

> **Next:** [Production Architecture](../12-production-architecture/README.md) — Clean architecture patterns
