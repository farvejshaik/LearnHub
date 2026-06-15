# Database Fundamentals

> Core database concepts: Relational vs NoSQL, Design, ACID, Normalization.

**Phase:** 3 - Data Layer | **Time:** 1 week

[Back to Index](../../README.md) | [Previous: Express.js](../04-expressjs/README.md) | [Next: PostgreSQL](../06-postgresql/README.md)

---

## Table of Contents

- [SQL vs NoSQL](#sql-vs-nosql)
- [Database Design](#database-design)
- [Normalization](#normalization)
- [ACID Properties](#acid-properties)
- [CAP Theorem](#cap-theorem)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## SQL vs NoSQL

```
Relational (SQL)                    Non-Relational (NoSQL)
┌─────────────────────┐            ┌─────────────────────────┐
│ Tables with rows    │            │ Multiple data models:   │
│ and columns         │            │                         │
│                     │            │ ┌─────────────────────┐ │
│ Users               │            │ │ Document: MongoDB   │ │
│ ┌──┬──────┬──────┐ │            │ │ Key-Value: Redis    │ │
│ │ID│ Name │Email │ │            │ │ Column: Cassandra   │ │
│ ├──┼──────┼──────┤ │            │ │ Graph: Neo4j        │ │
│ │1 │ Alice│ a@.. │ │            │ └─────────────────────┘ │
│ │2 │ Bob  │ b@.. │ │            │                         │
│ └──┴──────┴──────┘ │            │ Flexible schema         │
│ Structured schema   │            │ Horizontal scaling      │
│ ACID compliant      │            │ Eventual consistency    │
└─────────────────────┘            └─────────────────────────┘
```

| Feature | SQL | NoSQL |
|---------|-----|-------|
| **Schema** | Fixed schema | Dynamic schema |
| **Scaling** | Vertical | Horizontal |
| **ACID** | Full support | Varies |
| **Joins** | Complex joins | Embedded or references |
| **Best For** | Complex relationships | High volume, flexible data |
| **Examples** | PostgreSQL, MySQL | MongoDB, Redis, DynamoDB |

## Database Design

```
ER Diagram:

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│    Users     │         │    Posts     │         │  Comments    │
├──────────────┤         ├──────────────┤         ├──────────────┤
│ id (PK)      │───1:N──│ id (PK)      │───1:N──│ id (PK)      │
│ name         │         │ title        │         │ content      │
│ email        │         │ content      │         │ author_id    │
│ created_at   │         │ author_id(FK)│         │ post_id (FK) │
└──────────────┘         │ created_at   │         │ created_at   │
                         └──────────────┘         └──────────────┘
```

## Normalization

```
1NF: Each cell contains a single value, each row is unique
2NF: Meets 1NF, no partial dependencies
3NF: Meets 2NF, no transitive dependencies
```

## ACID Properties

| Property | Description | Example |
|----------|-------------|---------|
| **Atomicity** | All or nothing | Transfer: deduct A, add B |
| **Consistency** | Data always valid | Balance can't go negative |
| **Isolation** | Concurrent transactions don't interfere | Two transfers don't mix |
| **Durability** | Committed data survives crashes | Power failure doesn't lose data |

## CAP Theorem

```
You can only guarantee 2 out of 3:
- Consistency (C): All nodes see same data
- Availability (A): Every request gets a response
- Partition Tolerance (P): System works despite network failures

Most distributed systems choose AP or CP.
```

## Exercises

1. Design a schema for an e-commerce application.
2. Draw an ER diagram for a social media platform.
3. Normalize a denormalized table to 3NF.
4. Explain ACID with real-world transaction examples.
5. Choose between SQL and NoSQL for 5 different use cases.

## Interview Questions

1. **What is the difference between WHERE and HAVING?**
2. **Explain ACID properties with examples.**
3. **When should you use an index?**
4. **What is a database transaction?**
5. **What is the CAP theorem?**

---

> **Next:** [PostgreSQL Complete](../06-postgresql/README.md) — Master PostgreSQL
