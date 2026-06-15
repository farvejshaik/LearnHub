# Circular Queue — Fixed-Size Ring Buffer

> A queue where the last position connects back to the first, forming a ring.

**Phase:** 2 - Linear Structures | **Time:** 1h

[Back to Index](../README.md) | [Previous: Queue.md](./Queue.md) | [Next: Deque.md](./Deque.md)

---

## Table of Contents

- [What is a Circular Queue?](#what-is-a-circular-queue)
- [Why Circular?](#why-circular)
- [Core Operations](#core-operations)
- [Implementation: Array-Based](#implementation-array-based)
- [Implementation: Using Modular Arithmetic](#implementation-using-modular-arithmetic)
- [ASCII Diagram Walkthrough](#ascii-diagram-walkthrough)
- [Time Complexity](#time-complexity)
- [Applications](#applications)
- [Full Example](#full-example)

---

## What is a Circular Queue?

A circular queue (ring buffer) is a fixed-size queue where:
- The underlying array is treated as a **ring**
- When the rear reaches the end, it wraps around to index 0
- Uses **modular arithmetic** (`%`) to handle wrap-around

```
Regular Queue (wastes space):
  [used][used][used][free][free][free]
   ↑front              ↑rear
   After dequeuing, space at front is WASTED

Circular Queue (reuses space):
       ┌───┐
   ┌───│ 0 │───┐
   │   └───┘   │
 ┌─┴─┐       ┌─┴─┐
 │ 4 │       │ 1 │
 └─┬─┘       └─┬─┘
   │   ┌───┐   │
   └───│ 3 │←──┘
       └───┘
     ┌───┐
     │ 2 │
     └───┘

front = 1, rear = 4
After dequeue: front moves to 2
After enqueue(5): rear wraps to 0
```

## Why Circular?

In a regular array-based queue, dequeuing shifts all elements or wastes front space:

```
Regular queue after several enqueue/dequeue cycles:

  [_][_][C][D][E][_]    ← wasted space at front!
   ↑                   ↑
  front              rear
  
  Can't enqueue even though space exists!
```

Circular queue solves this by reusing freed positions:

```
Circular queue same scenario:

       ┌───┐
   ┌───│   │───┐
   │   └───┘   │
 ┌─┴─┐       ┌─┴─┐
 │   │       │ C │   ← front
 └─┬─┘       └─┬─┘
   │   ┌───┐   │
   └───│ D │←──┘
       └───┘
     ┌───┐
     │ E │   ← rear
     └───┘

Space at "top" is reused when rear wraps around!
```

## Core Operations

| Operation | Description | Time Complexity |
|-----------|-------------|-----------------|
| `enqueue(item)` | Add to rear | O(1) |
| `dequeue()` | Remove from front | O(1) |
| `peek()` | View front element | O(1) |
| `is_empty()` | Check if empty | O(1) |
| `is_full()` | Check if full | O(1) |
| `size()` | Number of elements | O(1) |

## Implementation: Array-Based

```python
class CircularQueue:
    """Fixed-size circular queue using a Python list."""

    def __init__(self, capacity: int) -> None:
        self._capacity = capacity
        self._data: list[object] = [None] * capacity
        self._front = 0
        self._rear = -1
        self._size = 0

    def enqueue(self, item: object) -> None:
        """Add item to the rear of the queue."""
        if self.is_full():
            raise OverflowError("enqueue to full circular queue")
        self._rear = (self._rear + 1) % self._capacity
        self._data[self._rear] = item
        self._size += 1

    def dequeue(self) -> object:
        """Remove and return the front item."""
        if self.is_empty():
            raise IndexError("dequeue from empty circular queue")
        item = self._data[self._front]
        self._data[self._front] = None  # help GC
        self._front = (self._front + 1) % self._capacity
        self._size -= 1
        return item

    def peek(self) -> object:
        """Return the front item without removing."""
        if self.is_empty():
            raise IndexError("peek from empty circular queue")
        return self._data[self._front]

    def is_empty(self) -> bool:
        return self._size == 0

    def is_full(self) -> bool:
        return self._size == self._capacity

    def size(self) -> int:
        return self._size

    def __repr__(self) -> str:
        if self.is_empty():
            return "CircularQueue([])"
        items = []
        idx = self._front
        for _ in range(self._size):
            items.append(str(self._data[idx]))
            idx = (idx + 1) % self._capacity
        return f"CircularQueue([{', '.join(items)}])"


# Usage
cq = CircularQueue(5)
cq.enqueue("A")
cq.enqueue("B")
cq.enqueue("C")
print(cq)           # CircularQueue([A, B, C])
print(cq.dequeue()) # A
print(cq.peek())    # B
cq.enqueue("D")
cq.enqueue("E")
cq.enqueue("F")     # wraps around
print(cq)           # CircularQueue([B, C, D, E, F])
```

## Implementation: Using Modular Arithmetic

A cleaner version tracking `front` and `count` instead of `rear`:

```python
class CircularQueueMod:
    """Circular queue tracking front and element count."""

    def __init__(self, capacity: int) -> None:
        self._capacity = capacity
        self._data: list[object] = [None] * capacity
        self._front = 0
        self._count = 0

    def _rear_index(self) -> int:
        """Calculate rear index from front and count."""
        return (self._front + self._count - 1) % self._capacity

    def enqueue(self, item: object) -> None:
        if self.is_full():
            raise OverflowError("queue is full")
        rear = (self._front + self._count) % self._capacity
        self._data[rear] = item
        self._count += 1

    def dequeue(self) -> object:
        if self.is_empty():
            raise IndexError("queue is empty")
        item = self._data[self._front]
        self._data[self._front] = None
        self._front = (self._front + 1) % self._capacity
        self._count -= 1
        return item

    def peek(self) -> object:
        if self.is_empty():
            raise IndexError("queue is empty")
        return self._data[self._front]

    def is_empty(self) -> bool:
        return self._count == 0

    def is_full(self) -> bool:
        return self._count == self._capacity

    def size(self) -> int:
        return self._count


# Usage
cq = CircularQueueMod(4)
cq.enqueue(10)
cq.enqueue(20)
cq.enqueue(30)
cq.enqueue(40)
print(cq.dequeue()) # 10
print(cq.peek())    # 20
cq.enqueue(50)      # wraps to index 0
print(cq.size())    # 4
```

## ASCII Diagram Walkthrough

### Step-by-step: Capacity 5

```
Initial: capacity=5, front=0, count=0
[_][_][_][_[_]
 ↑
 front

─── enqueue(A) ───
rear = (0 + 0) % 5 = 0
[A][_][_][_][_]
 ↑
 front,rear

─── enqueue(B) ───
rear = (0 + 1) % 5 = 1
[A][B][_][_][_]
 ↑
 front      ↑
            rear

─── enqueue(C) ───
rear = (0 + 2) % 5 = 2
[A][B][C][_][_]
 ↑
 front            ↑
                  rear

─── dequeue() ───
returns A, front = (0 + 1) % 5 = 1
[_][B][C][_][_]
    ↑
    front

─── enqueue(D) ───
rear = (1 + 2) % 5 = 3
[_][B][C][D][_]
    ↑
    front         ↑
                  rear

─── enqueue(E) ───
rear = (1 + 3) % 5 = 4
[_][B][C][D][E]
    ↑
    front              ↑
                       rear

─── enqueue(F) ───
rear = (1 + 4) % 5 = 0  ← WRAPS AROUND!
[F][B][C][D][E]
 ↑
 rear                ↑
                     front

─── dequeue() ───
returns B, front = (2) % 5 = 2
[F][_][C][D][E]
        ↑
        front
```

### Wrap-Around Visualization

```
Index:   0   1   2   3   4
       ┌───┬───┬───┬───┬───┐
       │ F │   │ C │ D │ E │
       └───┴───┴───┴───┴───┘
         ↑               ↑
        rear           front

Rear has wrapped from index 4 back to index 0
The "circular" nature allows reuse of freed slots!
```

## Time Complexity

| Operation | Time | Explanation |
|-----------|------|-------------|
| Enqueue | O(1) | Direct index calculation with modulo |
| Dequeue | O(1) | Direct index calculation with modulo |
| Peek | O(1) | Direct index access |
| Is empty/full | O(1) | Compare count to 0 or capacity |
| Search | O(n) | Must traverse ring |

## Applications

### 1. CPU Scheduling (Round Robin)

```python
class CPUTask:
    def __init__(self, name: str, burst: int) -> None:
        self.name = name
        self.burst = burst

    def __repr__(self) -> str:
        return f"{self.name}({self.burst})"


def round_robin_cpu(tasks: list[CPUTask], quantum: int) -> list[str]:
    """Simulate round-robin CPU scheduling."""
    n = len(tasks)
    queue = CircularQueue(n * 10)  # enough capacity
    for task in tasks:
        queue.enqueue(task)
    timeline: list[str] = []

    while not queue.is_empty():
        task = queue.dequeue()
        exec_time = min(task.burst, quantum)
        task.burst -= exec_time
        timeline.append(task.name)
        if task.burst > 0:
            queue.enqueue(task)

    return timeline


tasks = [CPUTask("P1", 4), CPUTask("P2", 3), CPUTask("P3", 2)]
print(round_robin_cpu(tasks, quantum=1))
# ['P1', 'P2', 'P3', 'P1', 'P2', 'P3', 'P1', 'P1']
```

### 2. Buffer for Streaming Data

```python
class StreamBuffer:
    """Fixed-size circular buffer for streaming data."""

    def __init__(self, capacity: int) -> None:
        self._buf = CircularQueue(capacity)

    def write(self, data: object) -> None:
        if self._buf.is_full():
            self._buf.dequeue()  # drop oldest
        self._buf.enqueue(data)

    def read_all(self) -> list[object]:
        result = []
        while not self._buf.is_empty():
            result.append(self._buf.dequeue())
        return result


buf = StreamBuffer(3)
for packet in ["p1", "p2", "p3", "p4", "p5"]:
    buf.write(packet)
print(buf.read_all())  # ['p3', 'p4', 'p5'] — keeps last 3
```

### 3. Music Player Queue

```python
class MusicQueue:
    """Circular queue for a music player playlist."""

    def __init__(self, max_songs: int = 10) -> None:
        self._queue = CircularQueue(max_songs)
        self._current = None

    def add_song(self, song: str) -> None:
        self._queue.enqueue(song)

    def next_song(self) -> str:
        if self._queue.is_empty():
            raise IndexError("no more songs")
        self._current = self._queue.dequeue()
        return self._current

    def repeat_cycle(self) -> str:
        """Play next and re-add current to end."""
        if self._queue.is_empty():
            raise IndexError("no songs in queue")
        song = self._queue.dequeue()
        self._queue.enqueue(song)  # re-add at end
        return song
```

## Circular Queue vs Regular Queue

| Feature | Regular Queue | Circular Queue |
|---------|--------------|----------------|
| Space usage | Wastes front space | Reuses all space |
| Wrap-around | No | Yes |
| Implementation | Dynamic list | Fixed array + modulo |
| Best for | Unknown size | Fixed-size buffer |

## Full Example

```python
class CircularQueue:
    def __init__(self, capacity: int) -> None:
        self._capacity = capacity
        self._data: list[object] = [None] * capacity
        self._front = 0
        self._count = 0

    def enqueue(self, item: object) -> None:
        if self.is_full():
            raise OverflowError("queue is full")
        idx = (self._front + self._count) % self._capacity
        self._data[idx] = item
        self._count += 1

    def dequeue(self) -> object:
        if self.is_empty():
            raise IndexError("queue is empty")
        item = self._data[self._front]
        self._data[self._front] = None
        self._front = (self._front + 1) % self._capacity
        self._count -= 1
        return item

    def peek(self) -> object:
        if self.is_empty():
            raise IndexError("queue is empty")
        return self._data[self._front]

    def is_empty(self) -> bool:
        return self._count == 0

    def is_full(self) -> bool:
        return self._count == self._capacity

    def size(self) -> int:
        return self._count

    def __repr__(self) -> str:
        if self.is_empty():
            return "CircularQueue([])"
        items = []
        for i in range(self._size()):
            idx = (self._front + i) % self._capacity
            items.append(repr(self._data[idx]))
        return f"CircularQueue([{', '.join(items)}])"

    def _size(self) -> int:
        return self._count


# Demo
if __name__ == "__main__":
    cq = CircularQueue(4)
    print(f"Empty: {cq.is_empty()}")  # True

    cq.enqueue(1)
    cq.enqueue(2)
    cq.enqueue(3)
    print(cq)  # CircularQueue([1, 2, 3])

    print(f"Peek: {cq.peek()}")  # 1
    print(f"Dequeue: {cq.dequeue()}")  # 1

    cq.enqueue(4)
    cq.enqueue(5)  # wraps around
    print(cq)  # CircularQueue([2, 3, 4, 5])
    print(f"Full: {cq.is_full()}")  # True
```

## Common Mistakes

| Mistake | Problem | Fix |
|---------|---------|-----|
| Not using modulo | Index out of bounds | Always use `% capacity` |
| Wrong initial rear | Off-by-one errors | Start `rear = -1` or track count |
| No size tracking | Can't distinguish full/empty | Use `_count` or a `bool` flag |
| Forgetting capacity | Wasted space or overflow | Set appropriate capacity upfront |

---

**Phase:** 2 - Linear Structures | **Time:** 1h
