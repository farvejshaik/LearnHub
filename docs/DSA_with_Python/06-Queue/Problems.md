# Queue Problems — Practice Set

> 9 problems (3 Easy, 4 Medium, 2 Hard) with complete solutions.

**Phase:** 2 - Linear Structures | **Time:** 2h

[Back to Index](../README.md) | [Previous: Deque.md](./Deque.md) | [Next: ../07-Hashing/](../07-Hashing/)

---

## Table of Contents

- [Easy (1-3)](#easy)
  - [1. Implement Queue using Stacks](#1-implement-queue-using-stacks)
  - [2. Number of Recent Calls](#2-number-of-recent-calls)
  - [3. First Unique Character in a String](#3-first-unique-character-in-a-string)
- [Medium (4-7)](#medium)
  - [4. Open the Lock](#4-open-the-lock)
  - [5. Rotting Oranges](#5-rotting-oranges)
  - [6. Perfect Squares](#6-perfect-squares)
  - [7. Sliding Window Maximum](#7-sliding-window-maximum)
- [Hard (8-9)](#hard)
  - [8. Alien Dictionary](#8-alien-dictionary)
  - [9. Word Ladder](#9-word-ladder)

---

## Easy

### 1. Implement Queue using Stacks

**LeetCode 232** | **Difficulty:** Easy

Implement a FIFO queue using only two stacks.

**Key Insight:** Use two stacks — one for enqueue, one for dequeue. When dequeue stack is empty, transfer all from enqueue stack.

```python
class MyQueue:
    """Queue implemented using two stacks."""

    def __init__(self) -> None:
        self._stack_in: list[int] = []
        self._stack_out: list[int] = []

    def push(self, x: int) -> None:
        """Push element to the back of the queue."""
        self._stack_in.append(x)

    def _transfer(self) -> None:
        """Transfer elements from input stack to output stack."""
        if not self._stack_out:
            while self._stack_in:
                self._stack_out.append(self._stack_in.pop())

    def pop(self) -> int:
        """Remove and return the front element."""
        self._transfer()
        return self._stack_out.pop()

    def peek(self) -> int:
        """Return the front element."""
        self._transfer()
        return self._stack_out[-1]

    def empty(self) -> bool:
        """Check if queue is empty."""
        return not self._stack_in and not self._stack_out


# Test
q = MyQueue()
q.push(1)
q.push(2)
print(q.peek())  # 1
print(q.pop())   # 1
print(q.empty()) # False
```

**Complexity:** Amortized O(1) per operation, O(n) space.

### 2. Number of Recent Calls

**LeetCode 933** | **Difficulty:** Easy

Count how many recent requests fall within the last 3000ms.

**Key Insight:** Use a queue to store timestamps. Remove old ones before counting.

```python
from collections import deque


class RecentCounter:
    """Count recent requests within a time window."""

    def __init__(self) -> None:
        self._queue: deque[int] = deque()

    def ping(self, t: int) -> int:
        """Add a new request at time t, return count in [t-3000, t]."""
        self._queue.append(t)
        while self._queue[0] < t - 3000:
            self._queue.popleft()
        return len(self._queue)


# Test
rc = RecentCounter()
print(rc.ping(1))    # [1] → 1
print(rc.ping(100))  # [1, 100] → 2
print(rc.ping(3001)) # [100, 3001] → 2 (1 is out of range)
print(rc.ping(3002)) # [100, 3001, 3002] → 3
```

**Complexity:** O(1) amortized per ping, O(n) space.

### 3. First Unique Character in a String

**LeetCode 387** | **Difficulty:** Easy

Find the index of the first non-repeating character.

**Key Insight:** Use a queue to track characters in order. A set tracks characters seen more than once.

```python
from collections import deque


def first_uniq_char(s: str) -> int:
    """Return index of first non-repeating character, or -1."""
    count: dict[str, int] = {}
    dq: deque[tuple[str, int]] = deque()

    for i, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        dq.append((ch, i))

    while dq:
        ch, idx = dq[0]
        if count[ch] == 1:
            return idx
        dq.popleft()

    return -1


# Test
print(first_uniq_char("leetcode"))     # 0 ('l')
print(first_uniq_char("loveleetcode")) # 2 ('v')
print(first_uniq_char("aabb"))         # -1
```

**Complexity:** O(n) time, O(1) space (at most 26 letters).

---

## Medium

### 4. Open the Lock

**LeetCode 752** | **Difficulty:** Medium

Find minimum turns to reach a target combination on a 4-wheel lock, avoiding deadends.

**Key Insight:** BFS using a queue — each state branches to 8 neighbors (4 wheels × 2 directions).

```python
from collections import deque


def open_lock(deadends: list[str], target: str) -> int:
    """Minimum turns to reach target, avoiding deadends."""
    dead: set[str] = set(deadends)
    if "0000" in dead:
        return -1
    if target == "0000":
        return 0

    queue: deque[tuple[str, int]] = deque([("0000", 0)])
    visited: set[str] = {"0000"}

    while queue:
        state, turns = queue.popleft()

        for i in range(4):
            for delta in (-1, 1):
                new_digit = (int(state[i]) + delta) % 10
                neighbor = state[:i] + str(new_digit) + state[i+1:]

                if neighbor == target:
                    return turns + 1

                if neighbor not in dead and neighbor not in visited:
                    visited.add(neighbor)
                    queue.append((neighbor, turns + 1))

    return -1


# Test
print(open_lock(["0201", "0101", "0102", "1212", "2002"], "0202"))  # 6
print(open_lock(["8888"], "0009"))  # 1
print(open_lock(["8887", "8889", "8878", "8898", "8788", "8988", "7888", "9888"], "8888"))  # -1
```

**Complexity:** O(10000) = O(1) time, O(10000) space.

### 5. Rotting Oranges

**LeetCode 994** | **Difficulty:** Medium

Find minutes until all fresh oranges rot (BFS from multiple sources).

**Key Insight:** Multi-source BFS — enqueue all rotten oranges initially, spread level by level.

```python
from collections import deque


def oranges_rotting(grid: list[list[int]]) -> int:
    """Return minutes until no fresh orange remains, or -1."""
    rows, cols = len(grid), len(grid[0])
    queue: deque[tuple[int, int]] = deque()
    fresh = 0

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                queue.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1

    if fresh == 0:
        return 0

    minutes = 0
    directions = [(0, 1), (0, -1), (1, 0), (-1, 0)]

    while queue:
        minutes += 1
        for _ in range(len(queue)):
            r, c = queue.popleft()
            for dr, dc in directions:
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    queue.append((nr, nc))

    return minutes - 1 if fresh == 0 else -1


# Test
print(oranges_rotting([[2,1,1],[1,1,0],[0,1,1]]))  # 4
print(oranges_rotting([[2,1,1],[0,1,1],[1,0,1]]))  # -1
print(oranges_rotting([[0,2]]))  # 0
```

**Complexity:** O(m×n) time, O(m×n) space.

### 6. Perfect Squares

**LeetCode 279** | **Difficulty:** Medium

Find least number of perfect squares that sum to n.

**Key Insight:** BFS — each node is a number, edges subtract perfect squares. First time reaching 0 = minimum steps.

```python
from collections import deque
import math


def num_squares(n: int) -> int:
    """Minimum perfect squares that sum to n."""
    if n <= 0:
        return 0

    squares = [i * i for i in range(1, int(math.isqrt(n)) + 1)]
    queue: deque[int] = deque([n])
    visited: set[int] = {n}
    level = 0

    while queue:
        level += 1
        for _ in range(len(queue)):
            remaining = queue.popleft()
            for sq in squares:
                if remaining == sq:
                    return level
                if remaining > sq and remaining - sq not in visited:
                    visited.add(remaining - sq)
                    queue.append(remaining - sq)

    return level


# Test
print(num_squares(12))   # 3 (4+4+4)
print(num_squares(13))   # 2 (4+9)
print(num_squares(1))    # 1
print(num_squares(100))  # 1 (100=10²)
```

**Complexity:** O(n × √n) time, O(n) space.

### 7. Sliding Window Maximum

**LeetCode 239** | **Difficulty:** Medium

Find the maximum value in each sliding window of size k.

**Key Insight:** Monotonic deque — maintain indices of useful elements in decreasing order.

```python
from collections import deque


def max_sliding_window(nums: list[int], k: int) -> list[int]:
    """Return max of each sliding window of size k."""
    dq: deque[int] = deque()
    result: list[int] = []

    for i in range(len(nums)):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= nums[i]:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])

    return result


# Test
print(max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3))
# [3, 3, 5, 5, 6, 7]
print(max_sliding_window([1], 1))
# [1]
print(max_sliding_window([7, 7, 7, 7], 2))
# [7, 7, 7]
```

**Complexity:** O(n) time, O(k) space.

---

## Hard

### 8. Alien Dictionary

**LeetCode 269** | **Difficulty:** Hard

Given sorted words in an alien language, determine the character order.

**Key Insight:** Build a graph from character comparisons, then topological sort with BFS (Kahn's algorithm using a queue).

```python
from collections import deque


def alien_order(words: list[str]) -> str:
    """Return the order of characters in alien language."""
    # Build adjacency list and in-degree count
    adj: dict[str, set[str]] = {c: set() for w in words for c in w}
    in_degree: dict[str, int] = {c: 0 for w in words for c in w}

    for i in range(len(words) - 1):
        w1, w2 = words[i], words[i + 1]
        min_len = min(len(w1), len(w2))
        # If w1 is longer but w2 is a prefix, invalid
        if len(w1) > len(w2) and w1[:min_len] == w2[:min_len]:
            return ""
        for j in range(min_len):
            if w1[j] != w2[j]:
                if w2[j] not in adj[w1[j]]:
                    adj[w1[j]].add(w2[j])
                    in_degree[w2[j]] += 1
                break

    # Topological sort with BFS (Kahn's algorithm)
    queue: deque[str] = deque()
    for ch, deg in in_degree.items():
        if deg == 0:
            queue.append(ch)

    order: list[str] = []
    while queue:
        ch = queue.popleft()
        order.append(ch)
        for neighbor in adj[ch]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    if len(order) != len(in_degree):
        return ""  # cycle detected

    return "".join(order)


# Test
print(alien_order(["wrt", "wrf", "er", "ett", "rftt"]))  # "wertf"
print(alien_order(["z", "x"]))  # "zx"
print(alien_order(["z", "x", "z"]))  # "" (cycle)
```

**Complexity:** O(C) time where C = total characters, O(1) space (at most 26 letters).

### 9. Word Ladder

**LeetCode 127** | **Difficulty:** Hard

Find shortest transformation sequence from beginWord to endWord, changing one letter at a time.

**Key Insight:** BFS — each word is a node, edges connect words differing by one letter.

```python
from collections import deque


def ladder_length(begin_word: str, end_word: str, word_list: list[str]) -> int:
    """Return length of shortest transformation sequence."""
    word_set = set(word_list)
    if end_word not in word_set:
        return 0

    queue: deque[tuple[str, int]] = deque([(begin_word, 1)])
    visited: set[str] = {begin_word}

    while queue:
        word, length = queue.popleft()

        for i in range(len(word)):
            for c in "abcdefghijklmnopqrstuvwxyz":
                if c == word[i]:
                    continue
                next_word = word[:i] + c + word[i+1:]

                if next_word == end_word:
                    return length + 1

                if next_word in word_set and next_word not in visited:
                    visited.add(next_word)
                    queue.append((next_word, length + 1))

    return 0


# Test
print(ladder_length("hit", "cog", ["hot","dot","dog","lot","log","cog"]))  # 5
print(ladder_length("hit", "cog", ["hot","dot","dog","lot","log"]))  # 0
print(ladder_length("a", "c", ["a","b","c"]))  # 2
```

**Complexity:** O(M² × N) time where M = word length, N = word list size. O(M×N) space.

---

## Problem Patterns Summary

| Pattern | Problems | Key Technique |
|---------|----------|---------------|
| Queue as buffer | 1, 2 | FIFO storage |
| BFS on graph | 4, 5, 9 | Queue + visited set |
| BFS for minimum | 6, 9 | Level-by-level BFS |
| Monotonic deque | 7 | Maintain useful elements only |
| Topological sort | 8 | Kahn's algorithm with queue |
| Two-stack queue | 1 | Transfer between stacks |

## Tips for Queue Problems

1. **BFS = Queue** — if you need level-order or shortest path, use a queue
2. **Monotonic deque** — for sliding window min/max problems
3. **Multiple sources** — enqueue all starting points simultaneously
4. **Track visited** — always use a set to avoid revisiting
5. **Level tracking** — use `for _ in range(len(queue))` to separate levels

---

**Phase:** 2 - Linear Structures | **Time:** 2h
