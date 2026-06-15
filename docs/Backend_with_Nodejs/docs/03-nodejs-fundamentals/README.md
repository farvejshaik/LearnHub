# Node.js Fundamentals

> Master Node.js core concepts: Event Loop, V8 Engine, Streams, HTTP, and more.

**Phase:** 2 - Foundations | **Time:** 2 weeks

[Back to Index](../../README.md) | [Previous: Roadmap](../02-roadmap/README.md) | [Next: Express.js](../04-expressjs/README.md)

---

## Table of Contents

- [What is Node.js?](#what-is-nodejs)
- [V8 Engine](#v8-engine)
- [Event Loop](#event-loop)
- [Microtasks vs Macrotasks](#microtasks-vs-macrotasks)
- [CommonJS vs ES Modules](#commonjs-vs-es-modules)
- [NPM & Package Management](#npm--package-management)
- [Environment Variables](#environment-variables)
- [Streams & Buffers](#streams--buffers)
- [HTTP Module](#http-module)
- [Exercises](#exercises)
- [Interview Questions](#interview-questions)

---

## What is Node.js?

Node.js is a JavaScript runtime built on Chrome's V8 engine that allows you to run JavaScript on the server side. It uses an event-driven, non-blocking I/O model that makes it lightweight and efficient.

```
Traditional Server (Apache, PHP)        Node.js Server
┌────────────────────────────┐         ┌────────────────────────────┐
│  Request 1 → Thread 1      │         │  Request 1 → Event Loop    │
│  Request 2 → Thread 2      │         │  Request 2 → Event Loop    │
│  Request 3 → Thread 3      │         │  Request 3 → Event Loop    │
│  Request 4 → Thread 4      │         │  Request 4 → Event Loop    │
│  Request 5 → Thread 5      │         │  Request 5 → Event Loop    │
│  ...                       │         │  ...                       │
│  Request N → Thread N       │         │  Request N → Event Loop    │
│                             │         │                             │
│  Threads are limited        │         │  Single thread handles      │
│  (usually 200-300)         │         │  thousands of connections   │
│  Each thread uses ~1MB      │         │  Each connection uses ~few  │
│  Memory grows quickly       │         │  KB. Memory efficient.      │
└────────────────────────────┘         └────────────────────────────┘
```

## V8 Engine

V8 is Google's open-source JavaScript engine that compiles JavaScript directly to native machine code.

```
JavaScript Code
      │
      ▼
┌─────────────┐
│    Parser    │  Parse JS into AST
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Ignition   │  Generate bytecode, execute quickly
│  (Interpreter)│
└──────┬──────┘
       │  Hot code detected
       ▼
┌─────────────┐
│   TurboFan   │  Compile to optimized machine code
│  (Compiler)  │
└─────────────┘
```

## Event Loop

```
   ┌───────────────────────────┐
┌─>│        Timers             │  setTimeout(), setInterval()
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
│  │     Pending Callbacks     │  I/O callbacks
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
│  │       Idle, Prepare       │  Internal use only
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
│  │        Poll               │  Retrieve new I/O events
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
│  │        Check              │  setImmediate() callbacks
│  └─────────────┬─────────────┘
│  ┌─────────────▼─────────────┐
│  │    Close Callbacks        │  socket.on('close', ...)
│  └─────────────┬─────────────┘
│                │
└────────────────┘
```

## Microtasks vs Macrotasks

```javascript
console.log('1: Synchronous');

setTimeout(() => console.log('2: setTimeout (macrotask)'), 0);

Promise.resolve().then(() => console.log('3: Promise (microtask)'));

process.nextTick(() => console.log('4: nextTick (microtask)'));

console.log('5: Synchronous');

// Output:
// 1: Synchronous
// 5: Synchronous
// 4: nextTick (microtask)
// 3: Promise (microtask)
// 2: setTimeout (macrotask)
```

## CommonJS vs ES Modules

```javascript
// CommonJS
const express = require('express');
module.exports = router;

// ES Modules
import express from 'express';
export default router;
```

| Feature | CommonJS | ES Modules |
|---------|----------|------------|
| Syntax | `require()` / `module.exports` | `import` / `export` |
| Loading | Synchronous | Asynchronous |
| File extension | Optional | Required in Node.js |
| Dynamic import | `require()` | `await import()` |

## NPM & Package Management

```bash
npm init -y
npm install express
npm install --save-dev jest
npx nodemon app.js
npm audit
npm outdated
```

## Environment Variables

```bash
# .env
DATABASE_URL=postgresql://user:pass@localhost:5432/mydb
JWT_SECRET=my-super-secret-key
PORT=3000
```

```javascript
import dotenv from 'dotenv';
dotenv.config();
const port = process.env.PORT || 3000;
```

## Streams & Buffers

```javascript
import { createReadStream } from 'fs';

const stream = createReadStream('large-file.txt', {
  highWaterMark: 64 * 1024
});

stream.on('data', (chunk) => {
  console.log(`Received ${chunk.length} bytes`);
});

const buf = Buffer.from('Hello World');
console.log(buf.toString());
```

## HTTP Module

```javascript
import http from 'http';

const server = http.createServer((req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Hello World' }));
  }
});

server.listen(3000);
```

## Exercises

1. Predict the output of event loop code without running it.
2. Create a CLI tool that reads a file and counts lines, words, characters.
3. Build an HTTP server that serves different content types based on URL path.
4. Create a program that reads a large CSV file using streams.
5. Build a script that spawns child processes and monitors their output.

## Interview Questions

1. **What is the Event Loop and how does it work?**
2. **Difference between `process.nextTick()` and `setImmediate()`?**
3. **What are Streams in Node.js?**
4. **Why is Node.js single-threaded but non-blocking?**
5. **What is the difference between `require` and `import`?**

---

> **Next:** [Express.js Complete](../04-expressjs/README.md) — Build APIs with Express
