# SQL Fundamentals with PostgreSQL

> Master the building blocks of relational databases: data types, constraints, queries, joins, indexes, and transactions.

**Level:** Intermediate | **Time:** 3h | **Prerequisites:** 03-advanced-python

[Back to Index](../README.md) | [Next: SQLAlchemy ORM](./02-sqlalchemy-orm.md)

---

## Prerequisites

Before diving into SQL fundamentals, you should:

- Understand basic database concepts (tables, rows, columns)
- Be comfortable with command-line tools
- Have PostgreSQL installed on your system

## Learning Outcomes

By the end of this module, you will be able to:

- Design and create database tables with appropriate data types and constraints
- Write SQL queries to insert, select, update, and delete data
- Use WHERE, ORDER BY, GROUP BY, and HAVING clauses effectively
- Perform INNER, LEFT, RIGHT, and FULL JOIN operations
- Write subqueries and Common Table Expressions (CTEs)
- Understand and create indexes for query optimization
- Use transactions and understand ACID properties
- Work with PostgreSQL's JSONB, array, and full-text search features

---

## Why Databases Matter in Backend Development

Every application needs persistent data storage. As a backend developer, you are responsible for:

- **Designing schemas** that model real-world entities and their relationships
- **Writing efficient queries** that retrieve and manipulate data
- **Ensuring data integrity** through constraints, transactions, and validation
- **Scaling** databases to handle millions of users and requests
- **Choosing the right database** for the job — SQL vs NoSQL

### The Two Worlds of Databases

| Feature | SQL (PostgreSQL) | NoSQL (MongoDB) |
|---------|------------------|-----------------|
| Schema | Fixed, predefined | Flexible, dynamic |
| Relationships | Foreign keys, JOINs | Embedding or referencing |
| Query Language | SQL (Structured Query Language) | MQL (MongoDB Query Language) |
| ACID | Full support | Varies (multi-document transactions in 4.0+) |
| Scaling | Vertical (bigger server) | Horizontal (more servers) |
| Best For | Complex queries, transactions | Rapid prototyping, unstructured data |

---

## Installing PostgreSQL

```bash
# macOS (Homebrew)
brew install postgresql@16
brew services start postgresql@16

# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# Connect to PostgreSQL
psql -U postgres
```

## Creating a Database

```sql
-- Create a new database
CREATE DATABASE myapp;

-- Connect to it
\c myapp

-- List all databases
\l

-- Drop a database
DROP DATABASE myapp;
```

---

## CREATE TABLE

Tables are the building blocks of relational databases. Each table represents an entity (users, posts, comments, etc.).

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    bio TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    role VARCHAR(20) DEFAULT 'user',
    profile_data JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Data Types

PostgreSQL offers rich data types. Here is a comprehensive reference:

| Data Type | Description | Example |
|-----------|-------------|---------|
| `INTEGER` | 4-byte integer | `42` |
| `BIGINT` | 8-byte integer | `9223372036854775807` |
| `SMALLINT` | 2-byte integer | `32767` |
| `SERIAL` | Auto-incrementing integer | Auto-generated |
| `BIGSERIAL` | Auto-incrementing bigint | Auto-generated |
| `NUMERIC(p,s)` | Exact decimal | `99.99` |
| `REAL` | 4-byte floating point | `3.14` |
| `DOUBLE PRECISION` | 8-byte floating point | `3.14159265` |
| `VARCHAR(n)` | Variable-length string | `'hello'` |
| `TEXT` | Variable-length unlimited string | `'any length'` |
| `BOOLEAN` | True or false | `TRUE` |
| `DATE` | Calendar date | `'2026-01-15'` |
| `TIME` | Time of day | `'14:30:00'` |
| `TIMESTAMP` | Date + time | `'2026-01-15 14:30:00'` |
| `TIMESTAMPTZ` | Timestamp with timezone | `'2026-01-15 14:30:00+00'` |
| `JSON` | JSON text (validated) | `'{"key": "value"}'` |
| `JSONB` | Binary JSON (indexed, faster) | `'{"key": "value"}'` |
| `UUID` | Universally unique identifier | `'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'` |
| `ARRAY` | Array of any type | `'{1,2,3}'` |
| `INET` | IP address | `'192.168.1.1'` |
| `CIDR` | Network address | `'192.168.1.0/24'` |
| `JSONPATH` | JSON path expression | `'$.*.key'` |

### Choosing the Right Data Type

```
INTEGER vs BIGINT:
- INTEGER: up to ~2.1 billion (good for most IDs, counters)
- BIGINT: up to 9.2 quintillion (use for high-volume tables)

VARCHAR vs TEXT:
- VARCHAR(n): when you need a max length constraint
- TEXT: when length is unpredictable (descriptions, content)

JSON vs JSONB:
- JSON: preserves exact input, slower queries
- JSONB: decomposed binary, faster queries, supports indexing

TIMESTAMP vs TIMESTAMPTZ:
- Always use TIMESTAMPTZ for production — it handles timezone conversions
```

---

## Constraints

Constraints enforce data integrity at the database level.

### PRIMARY KEY

```sql
-- Single column primary key
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- Composite primary key (for junction tables)
CREATE TABLE order_items (
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER DEFAULT 1,
    PRIMARY KEY (order_id, product_id)
);
```

### FOREIGN KEY

```sql
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    author_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_author
        FOREIGN KEY (author_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);
```

**Foreign Key Actions:**

| Action | Description |
|--------|-------------|
| `CASCADE` | Delete/update children when parent is deleted/updated |
| `SET NULL` | Set foreign key to NULL when parent is deleted |
| `SET DEFAULT` | Set foreign key to its default value |
| `RESTRICT` | Prevent deletion if children exist |
| `NO ACTION` | Similar to RESTRICT but checked at end of statement |

### NOT NULL and UNIQUE

```sql
CREATE TABLE emails (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    email VARCHAR(255) NOT NULL UNIQUE,
    is_verified BOOLEAN DEFAULT FALSE
);
```

### DEFAULT and CHECK

```sql
CREATE TABLE articles (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    view_count INTEGER DEFAULT 0,
    rating NUMERIC(3,2) CHECK (rating >= 0 AND rating <= 5),
    CONSTRAINT valid_status CHECK (status IN ('draft', 'published', 'archived'))
);
```

---

## INSERT

```sql
-- Single row insert
INSERT INTO users (username, email, password_hash, full_name)
VALUES ('johndoe', 'john@example.com', 'hashed_password_here', 'John Doe');

-- Multiple row insert
INSERT INTO users (username, email, password_hash, full_name)
VALUES
    ('janedoe', 'jane@example.com', 'hashed_pwd_1', 'Jane Doe'),
    ('bobsmith', 'bob@example.com', 'hashed_pwd_2', 'Bob Smith'),
    ('alicejones', 'alice@example.com', 'hashed_pwd_3', 'Alice Jones');

-- Insert with JSONB
INSERT INTO users (username, email, password_hash, profile_data)
VALUES (
    'techuser',
    'tech@example.com',
    'hashed_pwd',
    '{"theme": "dark", "notifications": true, "language": "en"}'
);

-- Insert from another table
INSERT INTO archived_users (username, email)
SELECT username, email FROM users WHERE is_active = FALSE;

-- INSERT ... ON CONFLICT (UPSERT)
INSERT INTO users (username, email, password_hash)
VALUES ('johndoe', 'john@example.com', 'new_hash')
ON CONFLICT (username)
DO UPDATE SET email = EXCLUDED.email, password_hash = EXCLUDED.password_hash;
```

---

## SELECT

```sql
-- Basic select
SELECT * FROM users;

-- Specific columns
SELECT username, email, created_at FROM users;

-- With aliases
SELECT
    username AS "User Name",
    email AS "Email Address",
    created_at AS "Joined"
FROM users;

-- Distinct values
SELECT DISTINCT role FROM users;

-- Filtering with WHERE
SELECT * FROM users WHERE is_active = TRUE;
SELECT * FROM users WHERE role = 'admin' AND is_active = TRUE;
SELECT * FROM users WHERE email LIKE '%@gmail.com';
SELECT * FROM users WHERE full_name IS NOT NULL;
SELECT * FROM users WHERE id IN (1, 2, 3);
SELECT * FROM users WHERE created_at BETWEEN '2026-01-01' AND '2026-06-30';
```

### WHERE Clause Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `=` | Equal | `WHERE status = 'active'` |
| `<>` or `!=` | Not equal | `WHERE role != 'admin'` |
| `>` | Greater than | `WHERE age > 18` |
| `<` | Less than | `WHERE price < 100` |
| `>=` | Greater or equal | `WHERE rating >= 4.0` |
| `<=` | Less or equal | `WHERE stock <= 10` |
| `BETWEEN` | Within range | `WHERE price BETWEEN 10 AND 50` |
| `IN` | Matches any in list | `WHERE status IN ('active', 'pending')` |
| `LIKE` | Pattern match | `WHERE name LIKE 'John%'` |
| `ILIKE` | Case-insensitive match | `WHERE name ILike '%john%'` |
| `IS NULL` | Is null | `WHERE deleted_at IS NULL` |
| `IS NOT NULL` | Is not null | `WHERE email IS NOT NULL` |
| `EXISTS` | Subquery returns rows | `WHERE EXISTS (SELECT 1 FROM orders)` |
| `NOT EXISTS` | Subquery returns no rows | `WHERE NOT EXISTS (...)` |

---

## ORDER BY, LIMIT, OFFSET

```sql
-- Sorting
SELECT * FROM users ORDER BY created_at DESC;

-- Multiple sort columns
SELECT * FROM products ORDER BY category ASC, price DESC;

-- Pagination
SELECT * FROM posts
ORDER BY created_at DESC
LIMIT 20 OFFSET 40;  -- Page 3 (0-indexed, 20 per page)

-- Alternative: SQL:2008 syntax
SELECT * FROM posts
ORDER BY created_at DESC
FETCH FIRST 20 ROWS ONLY
OFFSET 40 ROWS;
```

---

## Aggregate Functions

```sql
-- COUNT
SELECT COUNT(*) AS total_users FROM users;
SELECT COUNT(DISTINCT role) AS unique_roles FROM users;
SELECT role, COUNT(*) AS user_count FROM users GROUP BY role;

-- SUM
SELECT SUM(amount) AS total_revenue FROM orders WHERE status = 'completed';

-- AVG
SELECT AVG(rating) AS average_rating FROM reviews WHERE product_id = 1;

-- MIN / MAX
SELECT MIN(price) AS cheapest, MAX(price) AS most_expensive FROM products;

-- Combined
SELECT
    COUNT(*) AS total_orders,
    SUM(amount) AS total_revenue,
    AVG(amount) AS average_order,
    MIN(amount) AS smallest_order,
    MAX(amount) AS largest_order
FROM orders
WHERE created_at >= '2026-01-01';
```

---

## GROUP BY and HAVING

```sql
-- GROUP BY: aggregate per group
SELECT
    category,
    COUNT(*) AS product_count,
    AVG(price) AS avg_price,
    SUM(stock_quantity) AS total_stock
FROM products
GROUP BY category;

-- HAVING: filter groups (like WHERE but for aggregates)
SELECT
    category,
    AVG(price) AS avg_price
FROM products
GROUP BY category
HAVING AVG(price) > 50;

-- Real-world example: users with more than 5 posts
SELECT
    u.username,
    COUNT(p.id) AS post_count
FROM users u
LEFT JOIN posts p ON p.author_id = u.id
GROUP BY u.id, u.username
HAVING COUNT(p.id) > 5
ORDER BY post_count DESC;
```

---

## JOINs

JOINs combine rows from two or more tables based on related columns.

### INNER JOIN

Returns only rows that have matching values in both tables.

```sql
-- Posts with their authors
SELECT
    p.title,
    p.created_at,
    u.username AS author
FROM posts p
INNER JOIN users u ON p.author_id = u.id;

-- Multiple JOINs
SELECT
    p.title,
    u.username AS author,
    c.name AS category
FROM posts p
INNER JOIN users u ON p.author_id = u.id
INNER JOIN categories c ON p.category_id = c.id;
```

### LEFT JOIN (LEFT OUTER JOIN)

Returns all rows from the left table, and matching rows from the right table. NULL if no match.

```sql
-- All users and their post count (even users with no posts)
SELECT
    u.username,
    COUNT(p.id) AS post_count
FROM users u
LEFT JOIN posts p ON p.author_id = u.id
GROUP BY u.id, u.username;
```

### RIGHT JOIN (RIGHT OUTER JOIN)

Returns all rows from the right table, and matching rows from the left table.

```sql
-- All posts and their authors (even if author was deleted)
SELECT
    p.title,
    u.username AS author
FROM users u
RIGHT JOIN posts p ON p.author_id = u.id;
```

### FULL OUTER JOIN

Returns all rows from both tables. NULL where there is no match.

```sql
-- All users and all posts, with or without matches
SELECT
    u.username,
    p.title
FROM users u
FULL OUTER JOIN posts p ON p.author_id = u.id;
```

### CROSS JOIN

Returns the Cartesian product (every combination).

```sql
-- Every user paired with every category
SELECT u.username, c.name
FROM users u
CROSS JOIN categories c;
```

### SELF JOIN

A table joined with itself.

```sql
-- Find users who were referred by another user
SELECT
    u.username AS user,
    ref.username AS referred_by
FROM users u
LEFT JOIN users ref ON u.referred_by_id = ref.id;
```

### JOIN Summary Table

| Join Type | Returns |
|-----------|---------|
| INNER JOIN | Only matching rows from both tables |
| LEFT JOIN | All from left + matching from right (NULLs for no match) |
| RIGHT JOIN | All from right + matching from left (NULLs for no match) |
| FULL OUTER JOIN | All from both tables (NULLs where no match) |
| CROSS JOIN | Every possible combination |
| SELF JOIN | Table joined with itself |

---

## Subqueries

A subquery is a query nested inside another query.

```sql
-- Subquery in WHERE
SELECT * FROM posts
WHERE author_id IN (
    SELECT id FROM users WHERE role = 'admin'
);

-- Subquery in FROM (derived table)
SELECT
    avg_posts.post_count,
    u.username
FROM (
    SELECT author_id, COUNT(*) AS post_count
    FROM posts
    GROUP BY author_id
) avg_posts
INNER JOIN users u ON u.id = avg_posts.author_id
WHERE avg_posts.post_count > 5;

-- Correlated subquery (references outer query)
SELECT
    u.username,
    (SELECT COUNT(*) FROM posts WHERE author_id = u.id) AS post_count
FROM users u;

-- EXISTS subquery
SELECT * FROM users u
WHERE EXISTS (
    SELECT 1 FROM posts p WHERE p.author_id = u.id
);
```

---

## Common Table Expressions (CTEs)

CTEs make complex queries more readable by breaking them into named temporary result sets.

```sql
-- Basic CTE
WITH active_users AS (
    SELECT id, username, email
    FROM users
    WHERE is_active = TRUE
)
SELECT * FROM active_users;

-- CTE with aggregation
WITH
user_stats AS (
    SELECT
        author_id,
        COUNT(*) AS total_posts,
        MAX(created_at) AS last_post_date
    FROM posts
    GROUP BY author_id
),
active_authors AS (
    SELECT * FROM user_stats WHERE total_posts > 5
)
SELECT
    u.username,
    ua.total_posts,
    ua.last_post_date
FROM active_authors ua
INNER JOIN users u ON u.id = ua.author_id;

-- Recursive CTE (for hierarchical data)
WITH RECURSIVE category_tree AS (
    -- Base case: root categories
    SELECT id, name, parent_id, 0 AS depth
    FROM categories
    WHERE parent_id IS NULL

    UNION ALL

    -- Recursive case: child categories
    SELECT c.id, c.name, c.parent_id, ct.depth + 1
    FROM categories c
    INNER JOIN category_tree ct ON c.parent_id = ct.id
)
SELECT * FROM category_tree ORDER BY depth, name;
```

---

## UPDATE and DELETE

```sql
-- UPDATE
UPDATE users
SET is_active = FALSE, updated_at = CURRENT_TIMESTAMP
WHERE last_login < '2025-01-01';

-- UPDATE with subquery
UPDATE posts
SET category_id = (SELECT id FROM categories WHERE name = 'Uncategorized')
WHERE category_id IS NULL;

-- DELETE
DELETE FROM posts WHERE created_at < '2020-01-01';

-- DELETE with subquery
DELETE FROM comments
WHERE post_id IN (
    SELECT id FROM posts WHERE status = 'archived'
);

-- Soft delete (preferred in production)
UPDATE posts
SET deleted_at = CURRENT_TIMESTAMP
WHERE id = 123;
```

---

## CASE Statements

CASE is SQL's version of if/else logic.

```sql
-- Simple CASE
SELECT
    username,
    CASE role
        WHEN 'admin' THEN 'Administrator'
        WHEN 'moderator' THEN 'Moderator'
        WHEN 'user' THEN 'Regular User'
        ELSE 'Unknown'
    END AS role_name
FROM users;

-- Searched CASE
SELECT
    title,
    CASE
        WHEN view_count > 10000 THEN 'Viral'
        WHEN view_count > 1000 THEN 'Popular'
        WHEN view_count > 100 THEN 'Moderate'
        ELSE 'New'
    END AS popularity,
    CASE
        WHEN rating >= 4.5 THEN '★★★★★'
        WHEN rating >= 3.5 THEN '★★★★'
        WHEN rating >= 2.5 THEN '★★★'
        WHEN rating >= 1.5 THEN '★★'
        ELSE '★'
    END AS rating_stars
FROM posts;

-- CASE in aggregate (conditional counting)
SELECT
    COUNT(*) AS total_posts,
    COUNT(CASE WHEN status = 'published' THEN 1 END) AS published,
    COUNT(CASE WHEN status = 'draft' THEN 1 END) AS drafts,
    COUNT(CASE WHEN status = 'archived' THEN 1 END) AS archived
FROM posts;
```

---

## Window Functions

Window functions perform calculations across a set of rows related to the current row without collapsing them.

```sql
-- ROW_NUMBER: unique sequential number
SELECT
    username,
    created_at,
    ROW_NUMBER() OVER (ORDER BY created_at) AS row_num
FROM users;

-- RANK: rank with gaps for ties
SELECT
    title,
    view_count,
    RANK() OVER (ORDER BY view_count DESC) AS rank
FROM posts;

-- DENSE_RANK: rank without gaps
SELECT
    title,
    view_count,
    DENSE_RANK() OVER (ORDER BY view_count DESC) AS dense_rank
FROM posts;

-- Partition by category
SELECT
    title,
    category,
    view_count,
    ROW_NUMBER() OVER (PARTITION BY category ORDER BY view_count DESC) AS rank_in_category
FROM posts;

-- Running total
SELECT
    title,
    created_at,
    view_count,
    SUM(view_count) OVER (ORDER BY created_at) AS running_total_views
FROM posts;

-- Moving average (3-day window)
SELECT
    DATE(created_at) AS day,
    COUNT(*) AS daily_posts,
    AVG(COUNT(*)) OVER (ORDER BY DATE(created_at) ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_avg_3day
FROM posts
GROUP BY DATE(created_at);

-- LAG and LEAD: access previous/next rows
SELECT
    title,
    created_at,
    LAG(title, 1) OVER (ORDER BY created_at) AS previous_post,
    LEAD(title, 1) OVER (ORDER BY created_at) AS next_post
FROM posts;

-- NTILE: divide into buckets
SELECT
    username,
    created_at,
    NTILE(4) OVER (ORDER BY created_at) AS quartile
FROM users;
```

---

## Indexes

Indexes speed up queries by allowing the database to find rows without scanning the entire table.

### B-tree Index (Default)

```sql
-- Single column index
CREATE INDEX idx_users_email ON users(email);

-- Composite index
CREATE INDEX idx_posts_author_status ON posts(author_id, status);

-- Unique index (also enforces uniqueness)
CREATE UNIQUE INDEX idx_users_username ON users(username);
```

### GIN Index (for JSONB and arrays)

```sql
-- JSONB index
CREATE INDEX idx_users_profile ON users USING GIN(profile_data);

-- Query using JSONB index
SELECT * FROM users WHERE profile_data @> '{"theme": "dark"}';

-- Array index
CREATE INDEX idx_posts_tags ON posts USING GIN(tags);
SELECT * FROM posts WHERE tags @> ARRAY['python', 'backend'];
```

### Hash Index

```sql
-- Good for exact equality lookups
CREATE INDEX idx_users_email_hash ON users USING HASH(email);
```

### Partial Index

```sql
-- Index only active users
CREATE INDEX idx_active_users ON users(email) WHERE is_active = TRUE;

-- Index only published posts
CREATE INDEX idx_published_posts ON posts(created_at) WHERE status = 'published';
```

### Index Best Practices

```
DO:
- Index columns used in WHERE, JOIN, and ORDER BY
- Use composite indexes for multi-column queries
- Keep indexes small and targeted
- Monitor slow queries with EXPLAIN ANALYZE

DON'T:
- Over-index (slows down INSERT/UPDATE/DELETE)
- Index columns with low cardinality (boolean, status with few values)
- Index every column "just in case"
- Ignore index maintenance (bloat, fragmentation)
```

```sql
-- Check query performance
EXPLAIN ANALYZE
SELECT * FROM posts WHERE author_id = 5 AND status = 'published';
```

---

## Transactions

Transactions ensure that a group of operations either all succeed or all fail.

```sql
-- Basic transaction
BEGIN;

INSERT INTO accounts (user_id, balance) VALUES (1, 1000);
UPDATE accounts SET balance = balance - 100 WHERE user_id = 1;
UPDATE accounts SET balance = balance + 100 WHERE user_id = 2;

COMMIT;  -- or ROLLBACK; on error
```

### Isolation Levels

| Level | Dirty Read | Non-Repeatable Read | Phantom Read |
|-------|-----------|---------------------|--------------|
| READ UNCOMMITTED | Yes | Yes | Yes |
| READ COMMITTED | No | Yes | Yes |
| REPEATABLE READ | No | No | Yes |
| SERIALIZABLE | No | No | No |

```sql
-- Set isolation level
BEGIN ISOLATION LEVEL SERIALIZABLE;
-- ... operations ...
COMMIT;
```

### SAVEPOINT

```sql
BEGIN;

INSERT INTO orders (user_id, total) VALUES (1, 99.99);

SAVEPOINT order_created;

INSERT INTO order_items (order_id, product_id, quantity) VALUES (1, 5, 2);

-- If this fails, we can rollback to order_created
-- ROLLBACK TO SAVEPOINT order_created;

COMMIT;
```

---

## ACID Properties

| Property | Description |
|----------|-------------|
| **Atomicity** | All operations in a transaction succeed, or none do |
| **Consistency** | A transaction brings the database from one valid state to another |
| **Isolation** | Concurrent transactions don't interfere with each other |
| **Durability** | Once committed, data survives system failures |

---

## JSONB Operations

PostgreSQL's JSONB is incredibly powerful for semi-structured data.

```sql
-- Insert JSONB
INSERT INTO users (username, email, password_hash, profile_data)
VALUES ('testuser', 'test@test.com', 'hash', '{
    "theme": "dark",
    "notifications": {"email": true, "push": false},
    "tags": ["python", "backend"]
}');

-- Access JSONB fields
SELECT
    username,
    profile_data->>'theme' AS theme,
    profile_data->'notifications'->>'email' AS email_notif,
    profile_data->'tags' AS tags
FROM users;

-- Filter by JSONB
SELECT * FROM users WHERE profile_data->>'theme' = 'dark';
SELECT * FROM users WHERE profile_data->'notifications'->>'email' = 'true';

-- Check if key exists
SELECT * FROM users WHERE profile_data ? 'theme';
SELECT * FROM users WHERE profile_data ?| ARRAY['theme', 'language'];

-- containment
SELECT * FROM users WHERE profile_data @> '{"theme": "dark"}';

-- Update JSONB
UPDATE users
SET profile_data = jsonb_set(
    profile_data,
    '{notifications, push}',
    'true'
)
WHERE username = 'testuser';

-- Remove a key
UPDATE users
SET profile_data = profile_data - 'language'
WHERE username = 'testuser';

-- Aggregate to JSONB
SELECT jsonb_agg(jsonb_build_object('username', username, 'email', email))
FROM users WHERE is_active = TRUE;
```

---

## Array Operations

```sql
-- Create table with array
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255),
    tags TEXT[] DEFAULT '{}'
);

-- Insert arrays
INSERT INTO posts (title, tags) VALUES
('Python Tips', ARRAY['python', 'tips', 'beginner']),
('Django Guide', ARRAY['python', 'django', 'web']);

-- Query arrays
SELECT * FROM posts WHERE 'python' = ANY(tags);
SELECT * FROM posts WHERE tags @> ARRAY['python', 'django'];
SELECT * FROM posts WHERE tags && ARRAY['python', 'tips'];  -- overlap

-- Array functions
SELECT array_length(tags, 1) AS tag_count FROM posts;
SELECT unnest(tags) AS tag FROM posts;
```

---

## Full-Text Search

PostgreSQL has built-in full-text search capabilities.

```sql
-- Add tsvector column
ALTER TABLE posts ADD COLUMN search_vector tsvector;

-- Populate it
UPDATE posts SET search_vector =
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, ''));

-- Create GIN index for fast search
CREATE INDEX idx_posts_search ON posts USING GIN(search_vector);

-- Search
SELECT * FROM posts
WHERE search_vector @@ to_tsquery('english', 'python & backend');

-- Rank results
SELECT
    title,
    ts_rank(search_vector, to_tsquery('english', 'python & backend')) AS rank
FROM posts
WHERE search_vector @@ to_tsquery('english', 'python & backend')
ORDER BY rank DESC;

-- Auto-update with trigger
CREATE OR REPLACE FUNCTION update_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector :=
        to_tsvector('english',
            coalesce(NEW.title, '') || ' ' || coalesce(NEW.content, '')
        );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_search
BEFORE INSERT OR UPDATE ON posts
FOR EACH ROW EXECUTE FUNCTION update_search_vector();
```

---

## Exercises

### Exercise 1: SQL Queries

Write SQL queries for the following scenarios:

```sql
-- 1. Find all users who have published more than 5 posts
-- Your query here:

-- 2. Get the top 10 most viewed posts with their author names
-- Your query here:

-- 3. Find all comments on a specific post, including nested replies
-- Your query here:

-- 4. Get the total number of posts per category, sorted by count
-- Your query here:

-- 5. Find users who have bookmarked posts in the "Python" category
-- Your query here:
```

### Exercise 2: Database Design

Design a database schema for an e-commerce application with:
- Users (with addresses)
- Products (with variants)
- Categories (hierarchical)
- Orders (with order items)
- Reviews
- Shopping cart

---

## Interview Questions

1. **What is the difference between WHERE and HAVING?**
   - WHERE filters rows before grouping
   - HAVING filters groups after GROUP BY

2. **Explain the different types of JOINs with examples.**
   - INNER JOIN: matching rows from both tables
   - LEFT JOIN: all from left + matching from right
   - RIGHT JOIN: all from right + matching from left
   - FULL OUTER JOIN: all from both tables

3. **What are indexes and when should you use them?**
   - Indexes speed up queries by creating a data structure for fast lookups
   - Use on columns in WHERE, JOIN, and ORDER BY clauses
   - Don't over-index as it slows down writes

4. **Explain ACID properties.**
   - Atomicity: all or nothing
   - Consistency: valid state transitions
   - Isolation: concurrent transactions don't interfere
   - Durability: committed data persists

5. **What is a CTE and when would you use one?**
   - Common Table Expression: temporary named result set
   - Use for readability, recursion, or breaking complex queries

6. **What is the difference between DELETE and TRUNCATE?**
   - DELETE: row-by-row, logged, can be rolled back
   - TRUNCATE: faster, resets auto-increment, harder to rollback

7. **Explain database normalization (1NF, 2NF, 3NF).**
   - 1NF: atomic values, unique rows
   - 2NF: no partial dependencies
   - 3NF: no transitive dependencies

8. **What are window functions?**
   - Functions that perform calculations across a set of rows
   - Don't collapse rows like GROUP BY
   - Examples: ROW_NUMBER, RANK, LAG, LEAD, SUM OVER

---

## PostgreSQL Commands Quick Reference

```sql
-- Database
\l                    -- List databases
\c database_name      -- Connect to database
\dt                   -- List tables
\d table_name         -- Describe table
\di                   -- List indexes

-- CRUD
INSERT INTO ... VALUES (...);
SELECT ... FROM ... WHERE ...;
UPDATE ... SET ... WHERE ...;
DELETE FROM ... WHERE ...;

-- Joins
SELECT ... FROM a INNER JOIN b ON a.id = b.a_id;
SELECT ... FROM a LEFT JOIN b ON a.id = b.a_id;

-- Aggregation
SELECT col, COUNT(*), AVG(col) FROM table GROUP BY col HAVING COUNT(*) > 1;

-- Window Functions
ROW_NUMBER() OVER (PARTITION BY col ORDER BY col2)
RANK() OVER (ORDER BY col DESC)
LAG(col, 1) OVER (ORDER BY date_col)
```

---

[Back to Index](../README.md) | [Next: SQLAlchemy ORM](./02-sqlalchemy-orm.md)
