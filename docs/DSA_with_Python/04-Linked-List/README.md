# 04 - Linked List

> Master linked data structures from singly to circular variants with Python implementations.

**Phase:** 2 - Linear Structures | **Time:** 6h

[Back to Index](../README.md) | [Previous](../03-Recursion/README.md) | [Next](./Singly.md)

---

## Overview

Linked lists form the foundation of many advanced data structures. Unlike arrays, linked lists store elements in non-contiguous memory, connected via pointers. This module covers all major variants with complete Python implementations.

## Topics

| # | Topic | File | Time | Description |
|---|-------|------|------|-------------|
| 1 | Singly Linked List | [Singly.md](./Singly.md) | 2h | Node class, basic operations, traversal |
| 2 | Doubly Linked List | [Doubly.md](./Doubly.md) | 1.5h | Bidirectional navigation, prev/next pointers |
| 3 | Circular Linked List | [Circular.md](./Circular.md) | 1h | Circular singly and doubly variants |
| 4 | Problems | [Problems.md](./Problems.md) | 1.5h | 9 curated problems (Easy/Medium/Hard) |

## Learning Path

```
Singly.md ──► Doubly.md ──► Circular.md ──► Problems.md
   │              │              │               │
   ▼              ▼              ▼               ▼
 Basics       Bidirectional   Circular      Apply Skills
```

## Key Concepts

| Concept | Description | Time Complexity |
|---------|-------------|-----------------|
| Node | Container holding data and pointer(s) | O(1) access |
| Head | First node in the list | - |
| Tail | Last node in the list | - |
| Traversal | Visit every node sequentially | O(n) |
| Insertion | Add node at position | O(1) at head, O(n) at index |
| Deletion | Remove node at position | O(1) at head, O(n) at index |
| Search | Find node by value | O(n) |

## When to Use Linked Lists

- Insert/delete at beginning frequently
- Unknown size at creation time
- Need O(1) insertion/deletion (no shifting needed)
- Building other structures (stacks, queues, graphs)

## When NOT to Use

- Random access needed (use array)
- Memory overhead matters (pointers use extra space)
- Cache performance critical (arrays are cache-friendly)

## Prerequisites

- Python 3.13+
- Basic OOP concepts
- Understanding of references/pointers

## Navigation

| Topic | Difficulty | Key Skill |
|-------|-----------|-----------|
| [Singly Linked List](./Singly.md) | Beginner | Foundation |
| [Doubly Linked List](./Doubly.md) | Intermediate | Bidirectional pointers |
| [Circular Linked List](./Circular.md) | Intermediate | Cycle management |
| [Problems](./Problems.md) | Mixed | Pattern recognition |

---

[Back to Top](#)

---

[Back to Index](../README.md) | [Previous](../03-Recursion/README.md) | [Next](./Singly.md)
