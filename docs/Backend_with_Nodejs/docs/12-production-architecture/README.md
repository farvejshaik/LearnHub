# Production Architecture

> Clean Architecture, Service Layer, Repository Pattern, Error Handling.

**Phase:** 6 - Production | **Time:** 1 week

[Back to Index](../../README.md) | [Previous: Testing](../11-testing/README.md) | [Next: Deployment](../13-deployment/README.md)

---

## Table of Contents

- [Clean Architecture](#clean-architecture)
- [Production Folder Structure](#production-folder-structure)
- [Service Layer Pattern](#service-layer-pattern)
- [Repository Pattern](#repository-pattern)
- [Error Handling](#error-handling)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## Clean Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │ Routes   │  │Controllers│  │Validators│              │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘              │
├───────┼─────────────┼─────────────┼──────────────────────┤
│       │      Application Layer    │                      │
│  ┌────▼─────┐  ┌────▼─────┐  ┌───▼──────┐              │
│  │ Services │  │DTOs      │  │ Interfaces│              │
│  └────┬─────┘  └──────────┘  └──────────┘              │
├───────┼──────────────────────────────────────────────────┤
│       │        Domain Layer (Business Logic)             │
│  ┌────▼─────┐  ┌──────────┐  ┌──────────┐              │
│  │ Entities │  │ Value    │  │ Domain   │              │
│  │          │  │ Objects  │  │ Events   │              │
│  └──────────┘  └──────────┘  └──────────┘              │
├──────────────────────────────────────────────────────────┤
│                  Infrastructure Layer                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │ Database │  │ External │  │ File     │              │
│  │ (Prisma) │  │ Services │  │ System   │              │
│  └──────────┘  └──────────┘  └──────────┘              │
└──────────────────────────────────────────────────────────┘
```

## Production Folder Structure

```
src/
├── config/
│   ├── index.ts
│   └── database.ts
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.repository.ts
│   │   ├── auth.routes.ts
│   │   ├── auth.validator.ts
│   │   └── __tests__/
│   ├── users/
│   │   ├── user.controller.ts
│   │   ├── user.service.ts
│   │   ├── user.repository.ts
│   │   ├── user.routes.ts
│   │   └── user.validator.ts
│   └── posts/
│       ├── post.controller.ts
│       ├── post.service.ts
│       ├── post.repository.ts
│       ├── post.routes.ts
│       └── post.validator.ts
├── middleware/
│   ├── auth.ts
│   ├── error.ts
│   ├── rateLimiter.ts
│   └── logger.ts
├── lib/
│   ├── prisma.ts
│   └── redis.ts
├── utils/
│   ├── AppError.ts
│   └── asyncHandler.ts
├── types/
│   └── index.ts
├── app.ts
└── server.ts
```

## Service Layer Pattern

```typescript
export class UserService {
  constructor(private userRepository: UserRepository) {}

  async getAll(page: number = 1, limit: number = 10) {
    return this.userRepository.findAll(page, limit);
  }

  async getById(id: number) {
    const user = await this.userRepository.findById(id);
    if (!user) throw new AppError('User not found', 404);
    return user;
  }

  async create(data: CreateUserDTO) {
    const existing = await this.userRepository.findByEmail(data.email);
    if (existing) throw new AppError('Email already registered', 409);
    return this.userRepository.create(data);
  }
}
```

## Repository Pattern

```typescript
export class UserRepository {
  async findAll(page: number, limit: number) {
    const skip = (page - 1) * limit;
    return prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: number) {
    return prisma.user.findUnique({ where: { id } });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async create(data: CreateUserDTO) {
    return prisma.user.create({ data });
  }
}
```

## Error Handling

```typescript
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number,
    public isOperational: boolean = true
  ) {
    super(message);
  }
}

export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }
  logger.error('Unexpected error:', err);
  res.status(500).json({
    status: 'error',
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
}
```

## Exercises

1. Design a modular folder structure for a new project.
2. Implement service and repository layers.
3. Build a custom error class hierarchy.
4. Create middleware for request logging.
5. Implement dependency injection.

## Interview Questions

1. **What is the Repository pattern?**
2. **Why use Service Layer?**
3. **What is Dependency Injection?**
4. **How do you structure a production Node.js application?**
5. **What is the difference between operational and programmer errors?**

---

> **Next:** [Deployment](../13-deployment/README.md) — Deploy to production
