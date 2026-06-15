# 06 - Queue

> **Phase 2 - Linear Structures** | Queue, Circular Queue, Deque & Applications

[Back to Index](../README.md) | [Previous: Stack](../05-Stack/) | [Next: Queue.md](./Queue.md)

---

## Overview

A **Queue** is a linear data structure that follows the **FIFO (First In, First Out)** principle. Elements are added at the rear and removed from the front — like a line at a coffee shop. The first person to arrive is the first person served.

Unlike a stack (LIFO), a queue preserves insertion order and serves elements in the sequence they were added. Queues are essential for BFS, scheduling, buffering, and many real-world systems.

## What You'll Learn

| File | Topic | Key Concepts |
|------|-------|--------------|
| [Queue.md](./Queue.md) | FIFO Queue | Enqueue, Dequeue, Python list, collections.deque, queue.Queue |
| [Circular-Queue.md](./Circular-Queue.md) | Circular Queue | Wrap-around buffer, fixed size, modular arithmetic, ring buffer |
| [Deque.md](./Deque.md) | Double-Ended Queue | Both ends insert/remove, palindrome check, sliding window maximum |
| [Problems.md](./Problems.md) | Practice Problems | 9 problems (3 Easy, 4 Medium, 2 Hard) with solutions |

## Core Concept: FIFO

**First In, First Out** — the element added earliest is removed earliest.

```
Enqueue (add to rear) →  [D] [C] [B] [A]  → Dequeue (remove from front)
                          rear         front

Alice arrives first → served first
Dave arrives last  → served last
```

### Real-World Analogies

- Line at a grocery store — first in line gets served first
- Print job queue — documents print in submission order
- Airport boarding queue — first to check in boards first
- Ticket counter — first customer in line is served first
- Breadth-first search — explore all neighbors at current depth before going deeper

## Queue Variants

| Variant | Description | Best For |
|---------|-------------|----------|
| **Queue** | Basic FIFO | General purpose |
| **Circular Queue** | Ring buffer, reuses space | Fixed-size buffers, streaming |
| **Deque** | Double-ended queue | Need access to both ends |
| **Priority Queue** | Highest priority served first | Scheduling, Dijkstra's algorithm |

## Quick Comparison

| Operation | Python List | collections.deque | queue.Queue |
|-----------|------------|-------------------|-------------|
| Enqueue (rear) | O(1)* | O(1) | O(1) |
| Dequeue (front) | **O(n)** | O(1) | O(1) |
| Peek (front) | O(1) | O(1) | O(1) |
| Thread-safe | No | No | **Yes** |
| Max size | Unlimited | Unlimited | Optional |
| Best for | — | **Algorithms** | **Multi-threading** |

> \* O(1) amortized for append, but O(n) for pop(0) because all elements shift

## When to Use Queues

- **BFS traversal** of graphs/trees — level-order processing
- **Task scheduling** — round-robin CPU scheduling
- **Producer-consumer** patterns — decoupling producers and consumers
- **Sliding window** algorithms — maintaining a window of elements
- **Buffered I/O** — streaming data with fixed buffer
- **Print spooling** — queuing print jobs in order
- **Web crawl** — process pages in breadth-first order
- **Bipartite checking** — BFS with coloring

## When NOT to Use Queues

- Need random access → use list
- Need LIFO → use stack
- Need priority-based access → use heapq or priority queue
- Need fast search → use set/dict (hashing)
- Need to access middle elements → use deque or list

## Complexity Cheat Sheet

```
                    Enqueue    Dequeue    Peek     Search
                    ───────    ───────    ────     ──────
Python List         O(1)       O(n)       O(1)     O(n)
collections.deque   O(1)       O(1)       O(1)     O(n)
queue.Queue         O(1)       O(1)       O(1)     O(n)
Circular Queue      O(1)       O(1)       O(1)     O(n)
```

## Prerequisites

- [01 - Python Basics](../01-Python-Basics/)
- [05 - Stack](../05-Stack/)

## Key Takeaways

1. **Always prefer `collections.deque`** over Python lists for queue operations — O(1) vs O(n) for dequeue
2. **Circular queues** are ideal when you have a fixed-size buffer and want to reuse space
3. **Deque** is the most versatile — can act as both stack and queue
4. **BFS = Queue** — if you need level-order traversal, reach for a queue
5. **queue.Queue** is only needed for thread-safe operations in multi-threaded programs
6. **Monotonic deque** pattern solves sliding window min/max problems efficiently

## Common Patterns

### BFS Pattern
```python
from collections import deque

def bfs(start):
    queue = deque([start])
    visited = {start}
    while queue:
        node = queue.popleft()
        for neighbor in graph[node]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
```

### Level-Order Traversal
```python
def level_order(root):
    if not root:
        return []
    queue = deque([root])
    result = []
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        result.append(level)
    return result
```

### Sliding Window with Deque
```python
from collections import deque

def max_sliding_window(nums, k):
    dq = deque()
    result = []
    for i in range(len(nums)):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= nums[i]:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result
```

## Learning Path

```
Queue.md (fundamentals — FIFO, enqueue, dequeue, deque)
    ↓
Circular-Queue.md (fixed-size optimization — wrap-around, modular arithmetic)
    ↓
Deque.md (double-ended flexibility — appendleft, popleft, palindrome check)
    ↓
Problems.md (practice — 9 problems across difficulty levels)
```

## Navigation

| Section | Link | Time |
|---------|------|------|
| Queue Fundamentals | [Queue.md](./Queue.md) | 1.5h |
| Circular Queue | [Circular-Queue.md](./Circular-Queue.md) | 1h |
| Deque | [Deque.md](./Deque.md) | 1.5h |
| Practice Problems | [Problems.md](./Problems.md) | 2h |

## Related Topics

- **Stack** (05-Stack/) — LIFO counterpart to FIFO queues
- **Hashing** (07-Hashing/) — Uses queues in BFS patterns
- **Trees** (08-Tree/) — Level-order traversal uses queues
- **Graphs** (10-Graph/) — BFS uses queues extensively

---

**Phase:** 2 - Linear Structures | **Time:** 0.5h
