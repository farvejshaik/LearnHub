# Heap

> Complete binary trees with ordering property — min-heap, max-heap, heapify, and priority queues.

**Phase:** 3 - Trees & Graphs | **Time:** 2h

[Back to Index](../README.md) | [Previous: AVL Tree](./AVL.md) | [Next: Problems](./Problems.md)

---

## Table of Contents

- [What is a Heap](#what-is-a-heap)
- [Array Representation](#array-representation)
- [Insert Operation](#insert-operation)
- [Extract Operation](#extract-operation)
- [Heapify](#heapify)
- [Python heapq Module](#python-heapq-module)
- [Priority Queue](#priority-queue)
- [Applications](#applications)

---

## What is a Heap

A **heap** is a complete binary tree that satisfies the **heap property**:

### Min-Heap

```
For every node N:
    N.val ≤ all values in N's subtree

         1              ✓ Min-Heap
        / \
       3   5
      / \ / \
     7  4 8  6

         1              ✗ NOT Min-Heap (3 < 2)
        / \
       2   5
      / \
     3   4
```

### Max-Heap

```
For every node N:
    N.val ≥ all values in N's subtree

         8              ✓ Max-Heap
        / \
       7   6
      / \ / \
     3  4 5  2
```

### Key Properties

| Property | Description |
|---|---|
| Shape | Complete binary tree |
| Ordering | Parent ≤ children (min) or ≥ children (max) |
| Root | Minimum (min-heap) or Maximum (max-heap) |
| No ordering between siblings | Left child not necessarily < right child |

---

## Array Representation

Heaps are typically stored as **arrays** for efficiency.

### Index Relationships

```
For node at index i (0-based):
    Parent:       (i - 1) // 2
    Left child:   2 * i + 1
    Right child:  2 * i + 2
```

### Visual Example

```
Tree View:              Array View:
        1              [1, 3, 5, 7, 4, 8, 6]
       / \              0  1  2  3  4  5  6
      3   5
     / \ / \           Index 0 (val=1): parent=none, left=1, right=2
    7  4 8  6          Index 1 (val=3): parent=0, left=3, right=4
                       Index 2 (val=5): parent=0, left=5, right=6
                       Index 3 (val=7): parent=1, left=none, right=none
                       Index 4 (val=4): parent=1, left=none, right=none
```

### Build Tree from Array

```python
class HeapNode:
    """A node in a heap tree."""

    def __init__(self, val: int) -> None:
        self.val = val
        self.left: HeapNode | None = None
        self.right: HeapNode | None = None


def array_to_tree(arr: list[int]) -> HeapNode | None:
    """Convert array representation to tree structure."""
    if not arr:
        return None

    nodes = [HeapNode(val) for val in arr]

    for i in range(len(nodes)):
        left_idx = 2 * i + 1
        right_idx = 2 * i + 2

        if left_idx < len(nodes):
            nodes[i].left = nodes[left_idx]
        if right_idx < len(nodes):
            nodes[i].right = nodes[right_idx]

    return nodes[0]
```

---

## Insert Operation

### Algorithm (Sift Up / Bubble Up)

```
1. Add new element at the end of the array
2. Compare with parent
3. If violates heap property, swap with parent
4. Repeat until heap property is satisfied
```

### Visual Example (Min-Heap)

```
Insert 2 into:
        1
       / \
      3   5
     / \
    7   4

Step 1: Add 2 at end
        1
       / \
      3   5
     / \ /
    7  4 2

Step 2: Compare 2 with parent (3)
        2 < 3? Yes → Swap
        1
       / \
      2   5
     / \ /
    7  4 3

Step 3: Compare 2 with parent (1)
        2 < 1? No → Stop

Final:
        1
       / \
      2   5
     / \ /
    7  4 3
```

### Implementation

```python
class MinHeap:
    """Min-heap using array representation."""

    def __init__(self) -> None:
        self.heap: list[int] = []

    def parent(self, i: int) -> int:
        return (i - 1) // 2

    def left_child(self, i: int) -> int:
        return 2 * i + 1

    def right_child(self, i: int) -> int:
        return 2 * i + 2

    def swap(self, i: int, j: int) -> None:
        self.heap[i], self.heap[j] = self.heap[j], self.heap[i]

    def insert(self, val: int) -> None:
        """Insert a value into the heap."""
        self.heap.append(val)
        self._sift_up(len(self.heap) - 1)

    def _sift_up(self, i: int) -> None:
        """Move element up until heap property is satisfied."""
        while i > 0 and self.heap[i] < self.heap[self.parent(i)]:
            self.swap(i, self.parent(i))
            i = self.parent(i)
```

---

## Extract Operation

### Extract Min (Min-Heap)

```
1. Save root (minimum element)
2. Move last element to root
3. Compare with children
4. Swap with smaller child if needed
5. Repeat until heap property is satisfied
```

### Visual Example

```
Extract min from:
        1
       / \
      2   5
     / \ /
    7  4 3

Step 1: Save 1, move 3 to root
        3
       / \
      2   5
     / \
    7   4

Step 2: Compare 3 with children (2, 5)
        2 < 5 and 2 < 3 → Swap with 2
        2
       / \
      3   5
     / \
    7   4

Step 3: Compare 3 with children (7, 4)
        4 < 7 and 4 < 3? No → Stop

Final:
        2
       / \
      3   5
     / \
    7   4

Extracted value: 1
```

### Implementation

```python
    def extract_min(self) -> int:
        """Remove and return the minimum element."""
        if not self.heap:
            raise IndexError("Heap is empty")

        min_val = self.heap[0]
        last_val = self.heap.pop()

        if self.heap:
            self.heap[0] = last_val
            self._sift_down(0)

        return min_val

    def _sift_down(self, i: int) -> None:
        """Move element down until heap property is satisfied."""
        n = len(self.heap)

        while True:
            smallest = i
            left = self.left_child(i)
            right = self.right_child(i)

            if left < n and self.heap[left] < self.heap[smallest]:
                smallest = left
            if right < n and self.heap[right] < self.heap[smallest]:
                smallest = right

            if smallest == i:
                break

            self.swap(i, smallest)
            i = smallest
```

---

## Heapify

Convert an arbitrary array into a heap in **O(n)** time.

### Bottom-Up Heapify (Floyd's Algorithm)

```python
def heapify(arr: list[int]) -> None:
    """Convert array into a min-heap in O(n) time."""
    n = len(arr)

    # Start from last non-leaf node
    for i in range(n // 2 - 1, -1, -1):
        _sift_down(arr, i, n)


def _sift_down(arr: list[int], i: int, n: int) -> None:
    """Sift down element at index i."""
    while True:
        smallest = i
        left = 2 * i + 1
        right = 2 * i + 2

        if left < n and arr[left] < arr[smallest]:
            smallest = left
        if right < n and arr[right] < arr[smallest]:
            smallest = right

        if smallest == i:
            break

        arr[i], arr[smallest] = arr[smallest], arr[i]
        i = smallest
```

### Visual Example

```
Input array: [4, 7, 3, 8, 1, 5, 2]

As tree (not a heap):
        4
       / \
      7   3
     / \ / \
    8  1 5  2

Step 1: Heapify index 2 (value 3)
        4                4
       / \              / \
      7   3     →      7   2
     / \ / \          / \ / \
    8  1 5  2        8  1 5  3

Step 2: Heapify index 1 (value 7)
        4                4
       / \              / \
      7   2     →      1   2
     / \ / \          / \ / \
    8  1 5  3        8  7 5  3

Step 3: Heapify index 0 (value 4)
        4                1
       / \              / \
      1   2     →      4   2
     / \ / \          / \ / \
    8  7 5  3        8  7 5  3

        1                1
       / \              / \
      4   2     →      4   2
     / \ / \          / \ / \
    8  7 5  3        8  7 5  3

Final heap: [1, 4, 2, 8, 7, 5, 3]

        1
       / \
      4   2
     / \ / \
    8  7 5  3
```

### Complexity

| Method | Time | Notes |
|---|---|---|
| Top-down (n inserts) | O(n log n) | Insert n times |
| Bottom-up (heapify) | O(n) | Floyd's algorithm |

---

## Python heapq Module

Python's built-in heap implementation (min-heap only).

```python
import heapq


# Basic operations
heap: list[int] = []

# Insert
heapq.heappush(heap, 5)
heapq.heappush(heap, 3)
heapq.heappush(heap, 7)
heapq.heappush(heap, 1)

print(heap)  # [1, 3, 7, 5] — not fully sorted, just heap-ordered

# Extract min
min_val = heapq.heappop(heap)  # 1
print(min_val)

# Peek at min (without extracting)
peek = heap[0]  # 3

# Build heap from list (O(n))
arr = [5, 3, 7, 1, 4]
heapq.heapify(arr)  # [1, 3, 7, 5, 4]

# Extract n largest/smallest
three_largest = heapq.nlargest(3, [5, 3, 7, 1, 4])  # [7, 5, 4]
three_smallest = heapq.nsmallest(3, [5, 3, 7, 1, 4])  # [1, 3, 4]

# Merge sorted iterables
merged = list(heapq.merge([1, 3, 5], [2, 4, 6]))  # [1, 2, 3, 4, 5, 6]
```

### Max-Heap Trick

Python's heapq is min-heap only. For max-heap, negate values:

```python
max_heap: list[int] = []

# Insert (negate values)
heapq.heappush(max_heap, -5)
heapq.heappush(max_heap, -3)
heapq.heappush(max_heap, -7)

# Extract max (negate back)
max_val = -heapq.heappop(max_heap)  # -(-7) = 7

# Or use a wrapper
class MaxHeap:
    """Max-heap wrapper around heapq."""

    def __init__(self) -> None:
        self._heap: list[int] = []

    def push(self, val: int) -> None:
        heapq.heappush(self._heap, -val)

    def pop(self) -> int:
        return -heapq.heappop(self._heap)

    def peek(self) -> int:
        return -self._heap[0]

    def __len__(self) -> int:
        return len(self._heap)
```

### Heap with Custom Priority

```python
import heapq


class Task:
    """A task with priority for heap ordering."""

    def __init__(self, priority: int, name: str) -> None:
        self.priority = priority
        self.name = name

    def __lt__(self, other: Task) -> bool:
        return self.priority < other.priority


task_queue: list[Task] = []
heapq.heappush(task_queue, Task(3, "Low priority"))
heapq.heappush(task_queue, Task(1, "High priority"))
heapq.heappush(task_queue, Task(2, "Medium priority"))

next_task = heapq.heappop(task_queue)  # High priority
```

---

## Priority Queue

A **priority queue** is an abstract data type where each element has a priority. Elements are served in priority order.

### Implementation with Heap

```python
import heapq
from dataclasses import dataclass, field


@dataclass(order=True)
class PriorityQueueItem:
    """Priority queue item with automatic comparison."""
    priority: int
    item: str = field(compare=False)


class PriorityQueue:
    """Priority queue using min-heap."""

    def __init__(self) -> None:
        self._heap: list[PriorityQueueItem] = []

    def push(self, item: str, priority: int) -> None:
        heapq.heappush(self._heap, PriorityQueueItem(priority, item))

    def pop(self) -> str:
        if not self._heap:
            raise IndexError("Priority queue is empty")
        return heapq.heappop(self._heap).item

    def peek(self) -> str:
        if not self._heap:
            raise IndexError("Priority queue is empty")
        return self._heap[0].item

    def is_empty(self) -> bool:
        return len(self._heap) == 0

    def __len__(self) -> int:
        return len(self._heap)
```

### Usage

```python
pq = PriorityQueue()
pq.push("Task A", 3)
pq.push("Task B", 1)
pq.push("Task C", 2)

print(pq.pop())  # Task B (priority 1)
print(pq.pop())  # Task C (priority 2)
print(pq.pop())  # Task A (priority 3)
```

---

## Applications

### 1. Top-K Elements

```python
import heapq


def find_k_largest(arr: list[int], k: int) -> list[int]:
    """Find k largest elements using a min-heap of size k."""
    return heapq.nlargest(k, arr)


def find_k_smallest(arr: list[int], k: int) -> list[int]:
    """Find k smallest elements."""
    return heapq.nsmallest(k, arr)


# Streaming top-K
class TopKStream:
    """Maintain top-K elements from a stream."""

    def __init__(self, k: int) -> None:
        self.k = k
        self.min_heap: list[int] = []

    def add(self, num: int) -> None:
        if len(self.min_heap) < self.k:
            heapq.heappush(self.min_heap, num)
        elif num > self.min_heap[0]:
            heapq.heapreplace(self.min_heap, num)

    def top_k(self) -> list[int]:
        return sorted(self.min_heap, reverse=True)
```

### 2. Median of Data Stream

```python
import heapq


class MedianFinder:
    """Find median from a stream of numbers."""

    def __init__(self) -> None:
        self.max_heap: list[int] = []  # Lower half (negate values)
        self.min_heap: list[int] = []  # Upper half

    def add_num(self, num: int) -> None:
        heapq.heappush(self.max_heap, -num)

        # Ensure max_heap[0] <= min_heap[0]
        if self.min_heap and -self.max_heap[0] > self.min_heap[0]:
            val = -heapq.heappop(self.max_heap)
            heapq.heappush(self.min_heap, val)

        # Balance sizes
        if len(self.max_heap) > len(self.min_heap) + 1:
            val = -heapq.heappop(self.max_heap)
            heapq.heappush(self.min_heap, val)
        elif len(self.min_heap) > len(self.max_heap) + 1:
            val = heapq.heappop(self.min_heap)
            heapq.heappush(self.max_heap, -val)

    def find_median(self) -> float:
        if len(self.max_heap) > len(self.min_heap):
            return -self.max_heap[0]
        elif len(self.min_heap) > len(self.max_heap):
            return self.min_heap[0]
        else:
            return (-self.max_heap[0] + self.min_heap[0]) / 2.0
```

### 3. Kth Largest Element

```python
import heapq


def find_kth_largest(arr: list[int], k: int) -> int:
    """Find kth largest element using min-heap of size k."""
    min_heap = arr[:k]
    heapq.heapify(min_heap)

    for num in arr[k:]:
        if num > min_heap[0]:
            heapq.heapreplace(min_heap, num)

    return min_heap[0]
```

### 4. Merge K Sorted Lists

```python
import heapq
from typing import Optional


class ListNode:
    def __init__(self, val: int = 0, next: Optional["ListNode"] = None):
        self.val = val
        self.next = next


def merge_k_lists(lists: list[ListNode]) -> ListNode:
    """Merge k sorted linked lists using a min-heap."""
    heap: list[tuple[int, int, ListNode]] = []

    for i, node in enumerate(lists):
        if node is not None:
            heapq.heappush(heap, (node.val, i, node))

    dummy = ListNode()
    current = dummy

    while heap:
        val, i, node = heapq.heappop(heap)
        current.next = node
        current = current.next

        if node.next is not None:
            heapq.heappush(heap, (node.next.val, i, node.next))

    return dummy.next
```

### 5. Task Scheduling

```python
import heapq
from collections import defaultdict


def least_interval(tasks: list[str], n: int) -> int:
    """Schedule tasks with cooldown period n."""
    task_counts = defaultdict(int)
    for task in tasks:
        task_counts[task] += 1

    # Max-heap (negate counts)
    max_heap = [-count for count in task_counts.values()]
    heapq.heapify(max_heap)

    time = 0
    cooldown: list[tuple[int, int]] = []

    while max_heap or cooldown:
        time += 1

        if max_heap:
            count = -heapq.heappop(max_heap) - 1
            if count > 0:
                cooldown.append((count, time + n))

        # Check if any task is ready to re-add
        ready = [(c, t) for c, t in cooldown if t <= time]
        cooldown = [(c, t) for c, t in cooldown if t > time]

        for count, _ in ready:
            heapq.heappush(max_heap, -count)

    return time
```

---

## Summary

| Concept | Key Point |
|---|---|
| Heap property | Parent ≤ children (min) or ≥ children (max) |
| Array index | Parent: (i-1)//2, Children: 2i+1, 2i+2 |
| Insert | O(log n) — sift up |
| Extract | O(log n) — sift down |
| Heapify | O(n) — bottom-up |
| Space | O(n) |
| Python | `heapq` module (min-heap only) |

---

> **Next:** [Problems](./Problems.md) — Practice problems covering all tree concepts.
