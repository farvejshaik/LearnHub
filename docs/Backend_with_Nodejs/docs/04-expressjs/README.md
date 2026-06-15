# Express.js Complete

> Build production APIs with Express.js: Routing, Middleware, MVC Architecture.

**Phase:** 2 - Foundations | **Time:** 2 weeks

[Back to Index](../../README.md) | [Previous: Node.js](../03-nodejs-fundamentals/README.md) | [Next: Database Fundamentals](../05-database-fundamentals/README.md)

---

## Table of Contents

- [What is Express.js?](#what-is-expressjs)
- [Express Setup](#express-setup)
- [Routing](#routing)
- [Middleware](#middleware)
- [MVC Architecture](#mvc-architecture)
- [Async Error Handling](#async-error-handling)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## What is Express.js?

Express.js is a minimal, flexible Node.js web application framework that provides a robust set of features for web and mobile applications.

```
Without Express                          With Express
┌──────────────────────────┐            ┌──────────────────────────┐
│ const http = require...  │            │ const express = require..│
│ if (url === '/' &&       │            │ const app = express()    │
│     method === 'GET') {  │            │ app.get('/', handler)    │
│   // handle             │            │ app.get('/users', ...)   │
│ }                        │            │ app.post('/users', ...)  │
│ if (url === '/users' &&  │            │ app.listen(3000)         │
│     method === 'GET') {  │            └──────────────────────────┘
│ }                        │
└──────────────────────────┘
```

## Express Setup

```javascript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ message: 'API is running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## Routing

```javascript
app.get('/api/users', getUsers);
app.post('/api/users', createUser);
app.put('/api/users/:id', updateUser);
app.delete('/api/users/:id', deleteUser);

// Route parameters
app.get('/api/users/:id', (req, res) => {
  const { id } = req.params;
});

// Query parameters: GET /api/users?page=1&limit=10
app.get('/api/users', (req, res) => {
  const { page, limit, sort } = req.query;
});

// Modular routing
import { Router } from 'express';
const router = Router();
router.get('/', listUsers);
router.post('/', createUser);
app.use('/api/users', router);
```

## Middleware

```javascript
// Application-level
app.use((req, res, next) => {
  req.requestTime = new Date();
  next();
});

// Route-specific
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

app.get('/api/profile', authMiddleware, getProfile);

// Error middleware (4 parameters)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});
```

## MVC Architecture

```
src/
├── controllers/          # Handle HTTP requests
├── services/             # Business logic
├── repositories/         # Data access
├── routes/               # Route definitions
├── middlewares/           # Custom middleware
├── validators/           # Input validation
├── config/               # Configuration
├── utils/                # Utility functions
├── app.js                # Express app setup
└── server.js             # Server entry point

Request Flow:
Route → Middleware → Controller → Service → Repository → Database
```

## Async Error Handling

```javascript
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

app.get('/api/users', asyncHandler(async (req, res) => {
  const users = await userService.getAll();
  res.json(users);
}));

// Global error handler
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ status: 'error', message });
});
```

## Exercises

1. Build a REST API for a blog with CRUD for posts and comments.
2. Create middleware that logs every request with timestamp and method.
3. Build a rate limiter middleware (100 requests per minute per IP).
4. Create a validation middleware using Joi for user registration.
5. Build an API with proper error handling and error classes.

## Interview Questions

1. **What is middleware in Express?**
2. **Difference between `app.use()` and `app.get()`?**
3. **How does Express handle errors?**
4. **What is the difference between `req.params` and `req.query`?**
5. **How do you structure a large Express application?**

---

> **Next:** [Database Fundamentals](../05-database-fundamentals/README.md) — Learn database concepts
