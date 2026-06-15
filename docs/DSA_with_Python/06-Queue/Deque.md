# Deque — Double-Ended Queue

> A linear structure allowing insertion and removal from both ends.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous: Circular-Queue.md](./Circular-Queue.md) | [Next: Problems.md](./Problems.md)

---

## Table of Contents

- [What is a Deque?](#what-is-a-deque)
- [Deque vs Queue vs Stack](#deque-vs-queue-vs-stack)
- [Core Operations](#core-operations)
- [collections.deque in Python](#collectionsdeque-in-python)
- [Custom Deque Implementation](#custom-deque-implementation)
- [ASCII Diagram Walkthrough](#ascii-diagram-walkthrough)
- [Application 1: Palindrome Check](#application-1-palindrome-check)
- [Application 2: Sliding Window Maximum](#application-2-sliding-window-maximum)
- [Time Complexity](#time-complexity)
- [Full Example](#full-example)

---

## What is a Deque?

A **deque** (double-ended queue, pronounced "deck") is a linear collection that supports:
- **Insert and remove from both ends** — front and rear
- All operations are O(1) with `collections.deque`

```
                 Deque
    ┌─────┐              ┌─────┐
    │ REMOVAL/           │ REMOVAL/
    │ INSERTION          │ INSERTION
    │ FROM FRONT         │ FROM REAR
    └─────┘              └─────┘
        ↑                    ↑
   [A] [B] [C] [D] [E]
        front            rear
```

## Deque vs Queue vs Stack

| Feature | Stack | Queue | Deque |
|---------|-------|-------|-------|
| Insert | Top only | Rear only | **Both ends** |
| Remove | Top only | Front only | **Both ends** |
| Principle | LIFO | FIFO | **Flexible** |
| Can act as | — | — | Stack or Queue |

```
Deque can simulate both:

As Stack (LIFO):          As Queue (FIFO):
  push/pop from right       enqueue left, dequeue right
  
  push(B) → [B]             push_right(A) → [A]
  push(C) → [B,C]           push_right(B) → [A,B]
  pop()   → returns C       pop_left()    → returns A
           [B]                        [B]
```

## Core Operations

| Operation | Description | Time Complexity |
|-----------|-------------|-----------------|
| `append(item)` | Add to **rear** | O(1) |
| `appendleft(item)` | Add to **front** | O(1) |
| `pop()` | Remove from **rear** | O(1) |
| `popleft()` | Remove from **front** | O(1) |
| `peek_front()` | View front | O(1) |
| `peek_rear()` | View rear | O(1) |
| `is_empty()` | Check if empty | O(1) |
| `size()` | Number of elements | O(1) |

## collections.deque in Python

Python's `collections.deque` is the standard deque implementation. It's a doubly-linked list of blocks, giving O(1) for all ends.

```python
from collections import deque

dq: deque[int] = deque()

# Adding elements
dq.append(1)        # rear:  [1]
dq.append(2)        # rear:  [1, 2]
dq.appendleft(0)    # front: [0, 1, 2]
dq.appendleft(-1)   # front: [-1, 0, 1, 2]

print(dq)           # deque([-1, 0, 1, 2])

# Removing elements
print(dq.pop())     # 2 (rear)  → deque([-1, 0, 1])
print(dq.popleft()) # -1 (front) → deque([0, 1])

# Accessing
print(dq[0])        # 0 (front)
print(dq[-1])       # 1 (rear)
print(dq.index(1))  # 2 (position)
print(len(dq))      # 2

# Rotating
dq = deque([1, 2, 3, 4, 5])
dq.rotate(2)        # [4, 5, 1, 2, 3]
dq.rotate(-2)       # [1, 2, 3, 4, 5]  (back to original)

# Bulk operations
dq.extend([6, 7])       # add to rear
dq.extendleft([0, -1])  # add to front (NOTE: reversed!)
print(dq)  # deque([-1, 0, 1, 2, 3, 4, 5, 6, 7])

# Slicing and deletion
dq = deque([1, 2, 3, 4, 5])
del dq[2]          # deque([1, 2, 4, 5])
dq.rotate(1)       # deque([5, 1, 2, 4])
dq.rotate(-1)      # deque([1, 2, 4, 5])

# Max length (bounded deque)
bounded = deque([1, 2, 3], maxlen=5)
bounded.append(4)
bounded.append(5)
bounded.append(6)  # deque([2, 3, 4, 5, 6]) — oldest dropped
```

### deque Methods Quick Reference

| Method | Description | Example |
|--------|-------------|---------|
| `append(x)` | Add x to right end | `dq.append(1)` |
| `appendleft(x)` | Add x to left end | `dq.appendleft(1)` |
| `pop()` | Remove and return rightmost | `dq.pop()` |
| `popleft()` | Remove and return leftmost | `dq.popleft()` |
| `insert(i, x)` | Insert x at position i | `dq.insert(1, 5)` |
| `remove(x)` | Remove first occurrence of x | `dq.remove(3)` |
| `clear()` | Remove all elements | `dq.clear()` |
| `count(x)` | Count occurrences of x | `dq.count(2)` |
| `reverse()` | Reverse in place | `dq.reverse()` |
| `rotate(n)` | Rotate n steps right | `dq.rotate(1)` |
| `extend(iterable)` | Add items to right | `dq.extend([4,5])` |
| `extendleft(iter)` | Add items to left (reversed!) | `dq.extendleft([4,5])` |

## Custom Deque Implementation

Using a doubly-linked list for educational purposes:

```python
class Node:
    """Doubly-linked list node."""

    def __init__(self, value: object) -> None:
        self.value = value
        self.prev: Node | None = None
        self.next: Node | None = None


class LinkedDeque:
    """Deque using a doubly-linked list."""

    def __init__(self) -> None:
        self._head: Node | None = None
        self._tail: Node | None = None
        self._size = 0

    def append(self, item: object) -> None:
        """Add item to the rear."""
        node = Node(item)
        if self.is_empty():
            self._head = self._tail = node
        else:
            node.prev = self._tail
            self._tail.next = node
            self._tail = node
        self._size += 1

    def appendleft(self, item: object) -> None:
        """Add item to the front."""
        node = Node(item)
        if self.is_empty():
            self._head = self._tail = node
        else:
            node.next = self._head
            self._head.prev = node
            self._head = node
        self._size += 1

    def pop(self) -> object:
        """Remove and return rear item."""
        if self.is_empty():
            raise IndexError("pop from empty deque")
        node = self._tail
        if self._head is self._tail:
            self._head = self._tail = None
        else:
            self._tail = node.prev
            self._tail.next = None
        self._size -= 1
        return node.value

    def popleft(self) -> object:
        """Remove and return front item."""
        if self.is_empty():
            raise IndexError("popleft from empty deque")
        node = self._head
        if self._head is self._tail:
            self._head = self._tail = None
        else:
            self._head = node.next
            self._head.prev = None
        self._size -= 1
        return node.value

    def peek_front(self) -> object:
        if self.is_empty():
            raise IndexError("peek from empty deque")
        return self._head.value

    def peek_rear(self) -> object:
        if self.is_empty():
            raise IndexError("peek from empty deque")
        return self._tail.value

    def is_empty(self) -> bool:
        return self._size == 0

    def size(self) -> int:
        return self._size

    def __repr__(self) -> str:
        items = []
        node = self._head
        while node:
            items.append(str(node.value))
            node = node.next
        return f"LinkedDeque([{', '.join(items)}])"


# Demo
dq = LinkedDeque()
dq.append(1)
dq.append(2)
dq.appendleft(0)
print(dq)           # LinkedDeque([0, 1, 2])
print(dq.pop())     # 2
print(dq.popleft()) # 0
print(dq)           # LinkedDeque([1])
```

## ASCII Diagram Walkthrough

### appendleft and append

```
Start: deque([])
append(1):       [1]
append(2):       [1, 2]
appendleft(0):   [0, 1, 2]
appendleft(-1):  [-1, 0, 1, 2]

Doubly-linked view:
  None ← [-1] ⇄ [0] ⇄ [1] ⇄ [2] → None
         head              tail
```

### pop and popleft

```
Starting: [-1, 0, 1, 2]

pop():  removes 2 (tail)
  None ← [-1] ⇄ [0] ⇄ [1] → None
         head          tail
  Returns: 2

popleft(): removes -1 (head)
  None ← [0] ⇄ [1] → None
         head    tail
  Returns: -1
```

### rotate

```
deque = [1, 2, 3, 4, 5]
rotate(2):  move last 2 to front
  [4, 5, 1, 2, 3]
  
rotate(-2): move first 2 to rear
  [1, 2, 3, 4, 5]  (back to original)
  
rotate(-1):
  [2, 3, 4, 5, 1]
```

## Application 1: Palindrome Check

A deque naturally checks palindromes — compare and remove from both ends.

```python
from collections import deque


def is_palindrome(s: str) -> bool:
    """Check if string is a palindrome using a deque."""
    dq: deque[str] = deque()

    for ch in s.lower():
        if ch.isalnum():
            dq.append(ch)

    while len(dq) > 1:
        if dq.popleft() != dq.pop():
            return False
    return True


# Test cases
print(is_palindrome("racecar"))       # True
print(is_palindrome("A man a plan a canal Panama"))  # True
print(is_palindrome("hello"))         # False
print(is_palindrome("Was it a car or a cat I saw?"))  # True
print(is_palindrome(""))              # True
```

### How it works:

```
Input: "racecar"
After filtering: deque(['r','a','c','e','c','a','r'])

Step 1: popleft()=r, pop()=r → match ✓ → deque(['a','c','e','c','a'])
Step 2: popleft()=a, pop()=a → match ✓ → deque(['c','e','c'])
Step 3: popleft()=c, pop()=c → match ✓ → deque(['e'])
Length=1 → palindrome ✓
```

## Application 2: Sliding Window Maximum

Classic interview problem solved with a deque maintaining decreasing values.

```python
from collections import deque


def max_sliding_window(nums: list[int], k: int) -> list[int]:
    """
    Find the maximum value in each sliding window of size k.
    
    Uses a deque to store INDICES of useful elements in decreasing order.
    The front of the deque always holds the index of the current max.
    """
    if not nums or k <= 0:
        return []

    dq: deque[int] = deque()  # stores indices
    result: list[int] = []

    for i in range(len(nums)):
        # Remove elements outside current window
        while dq and dq[0] <= i - k:
            dq.popleft()

        # Remove smaller elements from rear (they're useless)
        while dq and nums[dq[-1]] <= nums[i]:
            dq.pop()

        dq.append(i)

        # Window is complete, record the max
        if i >= k - 1:
            result.append(nums[dq[0]])

    return result


# Test cases
print(max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], k=3))
# [3, 3, 5, 5, 6, 7]

print(max_sliding_window([1], k=1))
# [1]

print(max_sliding_window([1, -1], k=1))
# [1, -1]

print(max_sliding_window([9, 11], k=2))
# [11]
```

### Walkthrough: nums=[1,3,-1,-3,5,3,6,7], k=3

```
i=0: nums[0]=1, dq=[0]              → window not complete
i=1: nums[1]=3, remove 1 (1<3), dq=[1] → window not complete
i=2: nums[2]=-1, -1<3 keep, dq=[1,2]
     i≥k-1 → result.append(nums[1]=3)  → result=[3]
i=3: nums[3]=-3, -3<-1 keep, dq=[1,2,3]
     dq[0]=1 ≤ 3-3=0? No
     result.append(nums[1]=3)          → result=[3,3]
i=4: nums[4]=5, remove all (5>-1,-3,3), dq=[4]
     dq[0]=4 > 4-3=1, keep
     result.append(nums[4]=5)          → result=[3,3,5]
i=5: nums[5]=3, 3<5 keep, dq=[4,5]
     dq[0]=4 > 5-3=2, keep
     result.append(nums[4]=5)          → result=[3,3,5,5]
i=6: nums[6]=6, remove 3,5 (6>3,6>5), dq=[6]
     dq[0]=6 > 6-3=3, keep
     result.append(nums[6]=6)          → result=[3,3,5,5,6]
i=7: nums[7]=7, remove 6 (7>6), dq=[7]
     dq[0]=7 > 7-3=4, keep
     result.append(nums[7]=7)          → result=[3,3,5,5,6,7]
```

## Deque as Stack

```python
from collections import deque


class StackUsingDeque:
    """Stack implemented with a deque."""

    def __init__(self) -> None:
        self._dq: deque = deque()

    def push(self, item: object) -> None:
        self._dq.append(item)  # push to right

    def pop(self) -> object:
        if not self._dq:
            raise IndexError("pop from empty stack")
        return self._dq.pop()  # pop from right

    def peek(self) -> object:
        if not self._dq:
            raise IndexError("peek from empty stack")
        return self._dq[-1]

    def is_empty(self) -> bool:
        return len(self._dq) == 0

    def size(self) -> int:
        return len(self._dq)
```

## Deque as Queue

```python
from collections import deque


class QueueUsingDeque:
    """Queue implemented with a deque."""

    def __init__(self) -> None:
        self._dq: deque = deque()

    def enqueue(self, item: object) -> None:
        self._dq.append(item)  # add to right

    def dequeue(self) -> object:
        if not self._dq:
            raise IndexError("dequeue from empty queue")
        return self._dq.popleft()  # remove from left

    def peek(self) -> object:
        if not self._dq:
            raise IndexError("peek from empty queue")
        return self._dq[0]

    def is_empty(self) -> bool:
        return len(self._dq) == 0
```

## Time Complexity

| Operation | collections.deque | LinkedDeque |
|-----------|-------------------|-------------|
| append (rear) | O(1) | O(1) |
| appendleft (front) | O(1) | O(1) |
| pop (rear) | O(1) | O(1) |
| popleft (front) | O(1) | O(1) |
| Index access | O(n) | O(n) |
| Search | O(n) | O(n) |
| Insert at middle | O(n) | O(n) |

## Full Example: Balanced Parentheses with Deque

```python
from collections import deque


def is_balanced(expr: str) -> bool:
    """Check if parentheses/brackets are balanced using a deque."""
    stack: deque[str] = deque()
    pairs = {')': '(', ']': '[', '}': '{'}

    for ch in expr:
        if ch in '([{':
            stack.append(ch)
        elif ch in ')]}':
            if not stack or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0


# Test
print(is_balanced("({[]})"))   # True
print(is_balanced("([)]"))     # False
print(is_balanced("((()))"))   # True
print(is_balanced("(()"))      # False
```

## Common Mistakes

| Mistake | Problem | Fix |
|---------|---------|-----|
| Using `extendleft` wrong | Items reversed | `extendleft([1,2])` adds 2 then 1 |
| `dq[0]` on empty | IndexError | Check `len(dq) > 0` first |
| Using list as deque | O(n) popleft | Use `collections.deque` |
| Mixing append/pop sides | Wrong behavior | append+pop=stack, append+popleft=queue |

---

**Phase:** 2 - Linear Structures | **Time:** 1.5h
