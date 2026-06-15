# Queue — FIFO Data Structure

> A linear structure where the first element added is the first one removed.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous: README.md](./README.md) | [Next: Circular-Queue.md](./Circular-Queue.md)

---

## Table of Contents

- [What is a Queue?](#what-is-a-queue)
- [FIFO Principle](#fifo-principle)
- [Core Operations](#core-operations)
- [Implementation 1: Python List](#implementation-1-python-list)
- [Implementation 2: collections.deque](#implementation-2-collectionsdeque)
- [Implementation 3: queue.Queue](#implementation-3-queuequeue)
- [ASCII Diagram Walkthrough](#ascii-diagram-walkthrough)
- [Time Complexity](#time-complexity)
- [Applications](#applications)
- [Full Example](#full-example)

---

## What is a Queue?

A queue is an ordered collection where:
- **Enqueue** adds to the **rear** (back)
- **Dequeue** removes from the **front** (head)
- Access is restricted: you can only see the front element

Think of it like a real-world line:

```
Front → [Alice] [Bob] [Carol] [Dave] ← Rear
         ↑                      ↑
       (next to leave)    (just arrived)
```

## FIFO Principle

**First In, First Out** — the element that entered earliest leaves earliest.

```
Step 1: Enqueue(10)    →  [10]
Step 2: Enqueue(20)    →  [10, 20]
Step 3: Enqueue(30)    →  [10, 20, 30]
Step 4: Dequeue()      →  returns 10, queue is [20, 30]
Step 5: Dequeue()      →  returns 20, queue is [30]
```

## Core Operations

| Operation | Description | Time Complexity |
|-----------|-------------|-----------------|
| `enqueue(item)` | Add to rear | O(1) amortized (list), O(1) (deque) |
| `dequeue()` | Remove from front | O(n) (list), O(1) (deque) |
| `peek()` / `front()` | View front without removing | O(1) |
| `is_empty()` | Check if empty | O(1) |
| `size()` | Number of elements | O(1) |

## Implementation 1: Python List

Python lists can act as queues, but dequeue from the front is **O(n)** because all elements shift left.

```python
class ListQueue:
    """Queue implementation using a Python list (not recommended for production)."""

    def __init__(self) -> None:
        self._items: list = []

    def enqueue(self, item: object) -> None:
        """Add item to the rear of the queue."""
        self._items.append(item)

    def dequeue(self) -> object:
        """Remove and return the front item."""
        if self.is_empty():
            raise IndexError("dequeue from empty queue")
        return self._items.pop(0)  # O(n) — all elements shift

    def peek(self) -> object:
        """Return the front item without removing."""
        if self.is_empty():
            raise IndexError("peek from empty queue")
        return self._items[0]

    def is_empty(self) -> bool:
        """Check if queue is empty."""
        return len(self._items) == 0

    def size(self) -> int:
        """Return number of items in the queue."""
        return len(self._items)

    def __repr__(self) -> str:
        return f"ListQueue({self._items})"


# Usage
q = ListQueue()
q.enqueue("first")
q.enqueue("second")
q.enqueue("third")
print(q)           # ListQueue(['first', 'second', 'third'])
print(q.dequeue()) # 'first'
print(q.peek())    # 'second'
print(q.size())    # 2
```

### Why pop(0) is O(n)

```
Before pop(0):  [A, B, C, D, E]
                 ↑ removed

After pop(0):   [B, C, D, E]
                 B→index 0, C→index 1, D→index 2, E→index 3
                 All n-1 elements must shift left ← O(n)
```

## Implementation 2: collections.deque

`deque` (double-ended queue) provides **O(1)** enqueue and dequeue from both ends.

```python
from collections import deque


class DequeQueue:
    """Queue implementation using collections.deque (recommended)."""

    def __init__(self) -> None:
        self._items: deque = deque()

    def enqueue(self, item: object) -> None:
        """Add item to the rear of the queue."""
        self._items.append(item)  # O(1)

    def dequeue(self) -> object:
        """Remove and return the front item."""
        if self.is_empty():
            raise IndexError("dequeue from empty queue")
        return self._items.popleft()  # O(1)

    def peek(self) -> object:
        """Return the front item without removing."""
        if self.is_empty():
            raise IndexError("peek from empty queue")
        return self._items[0]

    def is_empty(self) -> bool:
        """Check if queue is empty."""
        return len(self._items) == 0

    def size(self) -> int:
        """Return number of items in the queue."""
        return len(self._items)

    def __repr__(self) -> str:
        return f"DequeQueue({list(self._items)})"


# Usage
q = DequeQueue()
q.enqueue(10)
q.enqueue(20)
q.enqueue(30)
print(q)           # DequeQueue([10, 20, 30])
print(q.dequeue()) # 10
print(q.peek())    # 20
```

### Why deque is O(1)

```
deque uses a doubly-linked block array internally:

  [Block A] ↔ [Block B] ↔ [Block C]
   items       items       items

append()   → adds to Block C's right end  → O(1)
popleft()  → removes from Block A's left  → O(1)

No element shifting required!
```

## Implementation 3: queue.Queue

Thread-safe queue for producer-consumer patterns. Uses locks internally.

```python
from queue import Queue


# Thread-safe queue
q = Queue(maxsize=100)

q.put("task_1")  # enqueue
q.put("task_2")
q.put("task_3")

print(q.get())  # 'task_1' — dequeue
print(q.get())  # 'task_2'

print(q.qsize())  # 1
print(q.empty())  # False
print(q.full())   # False
```

### queue.Queue vs deque

| Feature | `queue.Queue` | `collections.deque` |
|---------|---------------|---------------------|
| Thread-safe | Yes (uses locks) | No |
| Performance | Slower (lock overhead) | Faster |
| Max size | Optional `maxsize` | Unlimited |
| Use case | Multi-threading | Single-thread algorithms |

## ASCII Diagram Walkthrough

### Enqueue and Dequeue Simulation

```
Initial state: []
Front: nothing, Rear: nothing

─── Enqueue(A) ───
Front → [A] ← Rear

─── Enqueue(B) ───
Front → [A, B] ← Rear

─── Enqueue(C) ───
Front → [A, B, C] ← Rear

─── Dequeue() ───
Returns A
Front → [B, C] ← Rear

─── Dequeue() ───
Returns B
Front → [C] ← Rear

─── Enqueue(D) ───
Front → [C, D] ← Rear

─── Dequeue() ───
Returns C
Front → [D] ← Rear

─── Dequeue() ───
Returns D
Front → [] ← Rear (empty)
```

### BFS Using Queue

```
Graph:    1
         / \
        2   3
       / \   \
      4   5   6

BFS traversal using queue:

Step 1: Enqueue(1)          Queue: [1]
Step 2: Dequeue(1), Enqueue(2,3)  Queue: [2, 3]      → Visit 1
Step 3: Dequeue(2), Enqueue(4,5)  Queue: [3, 4, 5]   → Visit 2
Step 4: Dequeue(3), Enqueue(6)    Queue: [4, 5, 6]   → Visit 3
Step 5: Dequeue(4)                Queue: [5, 6]      → Visit 4
Step 6: Dequeue(5)                Queue: [6]          → Visit 5
Step 7: Dequeue(6)                Queue: []           → Visit 6

BFS Order: 1, 2, 3, 4, 5, 6
```

## Time Complexity

| Operation | Python List | collections.deque | queue.Queue |
|-----------|------------|-------------------|-------------|
| Enqueue (rear) | O(1) amortized | O(1) | O(1) |
| Dequeue (front) | **O(n)** | O(1) | O(1) |
| Peek (front) | O(1) | O(1) | O(1) |
| Search | O(n) | O(n) | O(n) |
| Space | O(n) | O(n) | O(n) |

> **Rule of thumb:** Always prefer `collections.deque` for queue operations in Python.

## Applications

### 1. BFS (Breadth-First Search)

```python
from collections import deque

def bfs(graph: dict[str, list[str]], start: str) -> list[str]:
    """BFS traversal using a queue."""
    visited: set[str] = set()
    queue: deque[str] = deque([start])
    visited.add(start)
    result: list[str] = []

    while queue:
        node = queue.popleft()
        result.append(node)
        for neighbor in graph[node]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    return result
```

### 2. Task Scheduler (Round Robin)

```python
from collections import deque


def round_robin(tasks: list[tuple[str, int]], quantum: int = 2) -> list[str]:
    """Simulate round-robin CPU scheduling."""
    queue: deque[tuple[str, int]] = deque(tasks)
    schedule: list[str] = []

    while queue:
        task_name, burst_time = queue.popleft()
        exec_time = min(burst_time, quantum)
        schedule.append(task_name)
        remaining = burst_time - quantum
        if remaining > 0:
            queue.append((task_name, remaining))

    return schedule


tasks = [("A", 5), ("B", 3), ("C", 4)]
print(round_robin(tasks, quantum=2))
# ['A', 'B', 'C', 'A', 'C', 'A']
```

### 3. Sliding Window Maximum (Preview)

```python
from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    """Find maximum in each sliding window of size k."""
    dq: deque[int] = deque()  # stores indices
    result: list[int] = []

    for i, num in enumerate(nums):
        while dq and nums[dq[-1]] <= num:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result


print(max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], k=3))
# [3, 3, 5, 5, 6, 7]
```

### 4. Generate Binary Numbers 1 to N

```python
from collections import deque


def generate_binary(n: int) -> list[str]:
    """Generate binary numbers from 1 to n using a queue."""
    result: list[str] = []
    queue: deque[str] = deque(["1"])

    for _ in range(n):
        curr = queue.popleft()
        result.append(curr)
        queue.append(curr + "0")
        queue.append(curr + "1")

    return result


print(generate_binary(5))
# ['1', '10', '11', '100', '101']
```

## Full Example: Queue Class with All Operations

```python
from collections import deque
from typing import Any


class Queue:
    """Complete queue implementation using collections.deque."""

    def __init__(self) -> None:
        self._data: deque[Any] = deque()

    def enqueue(self, item: Any) -> None:
        self._data.append(item)

    def dequeue(self) -> Any:
        if self.is_empty():
            raise IndexError("dequeue from empty queue")
        return self._data.popleft()

    def peek(self) -> Any:
        if self.is_empty():
            raise IndexError("peek from empty queue")
        return self._data[0]

    def is_empty(self) -> bool:
        return len(self._data) == 0

    def size(self) -> int:
        return len(self._data)

    def contains(self, item: Any) -> bool:
        return item in self._data

    def clear(self) -> None:
        self._data.clear()

    def __len__(self) -> int:
        return len(self._data)

    def __iter__(self):
        return iter(self._data)

    def __repr__(self) -> str:
        items = list(self._data)
        return f"Queue({items})"


# Demo
if __name__ == "__main__":
    q = Queue()
    for i in range(1, 6):
        q.enqueue(i * 10)
    print(q)            # Queue([10, 20, 30, 40, 50])
    print(q.dequeue())  # 10
    print(q.peek())     # 20
    print(30 in q)      # True
    print(q.size())     # 4
```

## Common Mistakes

| Mistake | Problem | Fix |
|---------|---------|-----|
| Using `list.pop(0)` | O(n) dequeue | Use `collections.deque` |
| Forgetting empty check | `IndexError` | Always check `is_empty()` |
| Using `append` + `pop` | Makes a stack, not queue | Use `append` + `popleft` |
| Ignoring thread safety | Race conditions | Use `queue.Queue` in threads |

## Practice

Try implementing:
1. A queue using two stacks
2. A queue with a maximum operation
3. A priority queue (hint: use `heapq`)

---

**Phase:** 2 - Linear Structures | **Time:** 1.5h
