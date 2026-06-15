# Prisma ORM Complete

> Type-safe database access with Prisma: Schema, Migrations, Client, CRUD.

**Phase:** 3 - Data Layer | **Time:** 2 weeks

[Back to Index](../../README.md) | [Previous: PostgreSQL](../06-postgresql/README.md) | [Next: Authentication](../08-authentication/README.md)

---

## Table of Contents

- [What is Prisma?](#what-is-prisma)
- [Prisma Setup](#prisma-setup)
- [Prisma Schema](#prisma-schema)
- [Migrations](#migrations)
- [CRUD Operations](#crud-operations)
- [Filtering](#filtering)
- [Pagination](#pagination)
- [Nested Queries](#nested-queries)
- [Transactions](#transactions)
- [Aggregations](#aggregations)
- [Prisma vs Alternatives](#prisma-vs-alternatives)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## What is Prisma?

Prisma is a modern ORM for Node.js and TypeScript that provides a type-safe database client, auto-generated queries, and schema-based migrations.

```
Traditional ORM                    Prisma
┌──────────────────────┐          ┌──────────────────────┐
│ User.find({          │          │ const users = await  │
│   where: {           │          │   prisma.user.findMany│
│     id: 1            │          │ });                   │
│   }                  │          │                       │
│ })                   │          │ // Fully typed!       │
│                      │          │ // Type errors at     │
│ // No type safety    │          │ // compile time       │
│ // Runtime errors    │          └──────────────────────┘
└──────────────────────┘
```

## Prisma Setup

```bash
npm install prisma @prisma/client
npx prisma init
```

## Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            Int       @id @default(autoincrement())
  email         String    @unique
  name          String?
  passwordHash  String    @map("password_hash")
  role          Role      @default(USER)
  createdAt     DateTime  @default(now()) @map("created_at")
  posts         Post[]
  @@map("users")
}

model Post {
  id            Int       @id @default(autoincrement())
  title         String
  content       String?
  published     Boolean   @default(false)
  authorId      Int       @map("author_id")
  author        User      @relation(fields: [authorId], references: [id])
  @@map("posts")
}

enum Role {
  USER
  ADMIN
}
```

## Migrations

```bash
npx prisma migrate dev --name init
npx prisma migrate deploy
npx prisma generate
npx prisma studio
```

## CRUD Operations

```typescript
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// CREATE
const user = await prisma.user.create({
  data: { email: 'alice@example.com', name: 'Alice', passwordHash: 'hash' },
});

// READ
const users = await prisma.user.findMany();
const userByEmail = await prisma.user.findUnique({ where: { email: 'alice@example.com' } });

// UPDATE
await prisma.user.update({ where: { id: 1 }, data: { name: 'Alice Smith' } });

// DELETE
await prisma.user.delete({ where: { id: 1 } });
```

## Filtering

```typescript
const users = await prisma.user.findMany({
  where: {
    role: 'USER',
    isActive: true,
    createdAt: { gte: new Date('2024-01-01') },
    name: { contains: 'ali', mode: 'insensitive' },
    OR: [{ role: 'ADMIN' }, { isActive: true }],
  },
});
```

## Pagination

```typescript
// Offset-based
const page1 = await prisma.post.findMany({ take: 10, skip: 0 });

// Cursor-based
const page2 = await prisma.post.findMany({ take: 10, skip: 1, cursor: { id: 10 } });
```

## Nested Queries

```typescript
const postsWithAuthors = await prisma.post.findMany({
  include: {
    author: true,
    comments: { include: { author: true }, take: 5 },
    _count: { select: { likes: true } },
  },
});
```

## Transactions

```typescript
const result = await prisma.$transaction(async (tx) => {
  const user = await tx.user.create({ data: { email: 'new@example.com', name: 'New', passwordHash: 'hash' } });
  const post = await tx.post.create({ data: { title: 'First Post', authorId: user.id } });
  return { user, post };
});
```

## Prisma vs Alternatives

| Feature | Prisma | Sequelize | TypeORM |
|---------|--------|-----------|---------|
| **Type Safety** | Excellent | Good | Good |
| **Schema** | Declarative | Model classes | Decorators |
| **Migrations** | Automatic | Manual | Automatic |
| **Learning Curve** | Low | Medium | High |

## Exercises

1. Design a Prisma schema for e-commerce.
2. Write queries with filters, sorting, pagination.
3. Implement nested create for user → posts → comments.
4. Use transactions for credit transfer.
5. Build a search feature using raw SQL.

## Interview Questions

1. **Why Prisma over other ORMs?**
2. **How does Prisma handle N+1 queries?**
3. **When would you use raw queries?**
4. **How do you handle migrations in production?**
5. **What are the limitations of Prisma?**

---

> **Next:** [Authentication](../08-authentication/README.md) — Secure your APIs
