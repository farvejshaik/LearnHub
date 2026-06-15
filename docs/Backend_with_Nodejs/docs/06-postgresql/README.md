# PostgreSQL Complete

> Master PostgreSQL: Queries, Joins, Indexes, Transactions, Performance.

**Phase:** 3 - Data Layer | **Time:** 2 weeks

[Back to Index](../../README.md) | [Previous: Database Fundamentals](../05-database-fundamentals/README.md) | [Next: Prisma ORM](../07-prisma-orm/README.md)

---

## Table of Contents

- [PostgreSQL Architecture](#postgresql-architecture)
- [Database Operations](#database-operations)
- [Table Operations](#table-operations)
- [CRUD Operations](#crud-operations)
- [Constraints](#constraints)
- [Indexes](#indexes)
- [Joins](#joins)
- [Aggregations](#aggregations)
- [Subqueries](#subqueries)
- [Transactions](#transactions)
- [100+ SQL Queries](#100-sql-queries)
- [Performance Optimization](#performance-optimization)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## PostgreSQL Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Client Application                    │
│                   (Node.js / Prisma)                     │
└────────────────────────┬────────────────────────────────┘
                         │ TCP/IP
┌────────────────────────▼────────────────────────────────┐
│                   PostgreSQL Server                      │
│  ┌──────────────────────────────────────────────────┐   │
│  │               Postmaster Process                  │   │
│  └────────────────────────┬─────────────────────────┘   │
│  ┌────────────────────────▼─────────────────────────┐   │
│  │              Backend Processes                    │   │
│  └────────────────────────┬─────────────────────────┘   │
│  ┌────────────────────────▼─────────────────────────┐   │
│  │              Shared Memory                        │   │
│  │  ┌────────────┐  ┌────────────┐  ┌──────────┐   │   │
│  │  │Shared Buffers│ │ WAL Buffer │ │  Locks   │   │   │
│  │  └────────────┘  └────────────┘  └──────────┘   │   │
│  └──────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

## Database Operations

```sql
CREATE DATABASE myapp;
\l
\c myapp
DROP DATABASE myapp;
```

## Table Operations

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    author_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    published BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## CRUD Operations

```sql
-- INSERT
INSERT INTO users (name, email, password_hash)
VALUES ('Alice', 'alice@example.com', 'hashed_password');

-- SELECT
SELECT * FROM users WHERE role = 'admin';
SELECT * FROM users ORDER BY created_at DESC LIMIT 10;

-- UPDATE
UPDATE users SET name = 'Alice Smith' WHERE id = 1;

-- DELETE
DELETE FROM users WHERE id = 1;
```

## Constraints

```sql
id SERIAL PRIMARY KEY
email VARCHAR(255) UNIQUE NOT NULL
age INTEGER CHECK (age >= 0 AND age <= 150)
role VARCHAR(20) CHECK (role IN ('user', 'admin'))
is_active BOOLEAN DEFAULT true
author_id INTEGER REFERENCES users(id) ON DELETE CASCADE
```

## Indexes

```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_posts_author_published ON posts(author_id, published);
CREATE INDEX idx_active_users ON users(email) WHERE is_active = true;
CREATE UNIQUE INDEX idx_users_email_unique ON users(email);
EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'alice@example.com';
```

## Joins

```sql
-- INNER JOIN
SELECT users.name, posts.title
FROM users INNER JOIN posts ON users.id = posts.author_id;

-- LEFT JOIN
SELECT users.name, COUNT(posts.id) as post_count
FROM users LEFT JOIN posts ON users.id = posts.author_id
GROUP BY users.id;

-- Multiple joins
SELECT u.name, p.title, c.content
FROM users u
INNER JOIN posts p ON u.id = p.author_id
LEFT JOIN comments c ON p.id = c.post_id;
```

## Aggregations

```sql
SELECT author_id, COUNT(*) as post_count
FROM posts GROUP BY author_id
HAVING COUNT(*) > 5;

SELECT DATE(created_at) as date, COUNT(*) as posts_created
FROM posts WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(created_at) ORDER BY date;
```

## Transactions

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;

BEGIN;
INSERT INTO orders (user_id, total) VALUES (1, 100);
SAVEPOINT order_inserted;
INSERT INTO order_items (order_id, product_id) VALUES (1, 5);
ROLLBACK TO order_inserted;
COMMIT;
```

## 100+ SQL Queries

```sql
-- 1. Users created in last 7 days
SELECT * FROM users WHERE created_at >= NOW() - INTERVAL '7 days';

-- 2. Users with no posts
SELECT u.* FROM users u LEFT JOIN posts p ON u.id = p.author_id WHERE p.id IS NULL;

-- 3. Most popular author
SELECT u.name, COUNT(p.id) as post_count
FROM users u INNER JOIN posts p ON u.id = p.author_id
GROUP BY u.id ORDER BY post_count DESC LIMIT 1;

-- 4. Running total
SELECT author_id, created_at,
  COUNT(*) OVER (PARTITION BY author_id ORDER BY created_at) as running_count
FROM posts;

-- 5. Rank users
SELECT u.name, COUNT(p.id) as post_count,
  RANK() OVER (ORDER BY COUNT(p.id) DESC) as rank
FROM users u LEFT JOIN posts p ON u.id = p.author_id GROUP BY u.id;
```

## Performance Optimization

```sql
EXPLAIN ANALYZE SELECT * FROM posts WHERE author_id = 1;
CREATE INDEX idx_posts_author ON posts(author_id);
ANALYZE users;
```

## Exercises

1. Design a schema for an e-commerce application.
2. Write queries to find top 5 customers by order total.
3. Create a view for monthly sales summary.
4. Write a transaction for money transfer.
5. Create indexes to optimize slow queries.

## Interview Questions

1. **What is the difference between WHERE and HAVING?**
2. **When should you use an index?**
3. **How do you optimize slow SQL queries?**
4. **Explain different types of JOINs.**
5. **What are Window Functions?**

---

> **Next:** [Prisma ORM Complete](../07-prisma-orm/README.md) — Type-safe database access
