# 05 - Stack

> Master the LIFO data structure and its powerful applications.

**Phase:** 2 - Linear Structures | **Time:** 5h

[Back to Index](../README.md) | [Previous](../04-Linked-List/README.md) | [Next](./Theory.md)

---

## Overview

A stack is a linear data structure that follows the Last-In-First-Out (LIFO) principle. The last element added is the first to be removed. This module covers theory, implementation, and the powerful monotonic stack pattern.

## Topics

| # | Topic | File | Time | Description |
|---|-------|------|------|-------------|
| 1 | Theory | [Theory.md](./Theory.md) | 2h | LIFO, operations, applications |
| 2 | Monotonic Stack | [Monotonic-Stack.md](./Monotonic-Stack.md) | 1.5h | Increasing/decreasing patterns |
| 3 | Problems | [Problems.md](./Problems.md) | 1.5h | 9 curated problems (Easy/Medium/Hard) |

## Learning Path

```
Theory.md ──► Monotonic-Stack.md ──► Problems.md
    │               │                      │
    ▼               ▼                      ▼
 Basics         Advanced             Apply Skills
```

## Key Concepts

| Concept | Description | Time Complexity |
|---------|-------------|-----------------|
| Push | Add element to top | O(1) |
| Pop | Remove element from top | O(1) |
| Peek/Top | View top element | O(1) |
| isEmpty | Check if stack is empty | O(1) |
| Size | Get number of elements | O(1) |

## When to Use Stacks

- Reverse processing (undo, backspace)
- Matching pairs (brackets, tags)
- Expression evaluation and conversion
- DFS traversal (recursive and iterative)
- Monotonic stack problems (next greater/smaller)

## Python Implementations

| Method | Pros | Cons |
|--------|------|------|
| `list` | Simple, built-in | Amortized O(1) for append |
| `collections.deque` | True O(1) both ends | Slightly more complex |
| `queue.LifoQueue` | Thread-safe | Overhead for single-thread |

## Prerequisites

- Python 3.13+
- Basic list/linked list understanding
- Function recursion

## Navigation

| Topic | Difficulty | Key Skill |
|-------|-----------|-----------|
| [Theory](./Theory.md) | Beginner | Stack fundamentals |
| [Monotonic Stack](./Monotonic-Stack.md) | Intermediate | Pattern recognition |
| [Problems](./Problems.md) | Mixed | Problem solving |

---

[Back to Top](#)

---

[Back to Index](../README.md) | [Previous](../04-Linked-List/README.md) | [Next](./Theory.md)
