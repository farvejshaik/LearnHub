# 03 - Recursion

> Recursion is a fundamental problem-solving technique where a function calls itself on smaller subproblems. Understanding recursion deeply is essential for mastering trees, graphs, dynamic programming, and backtracking.

**Phase:** 2 - Linear Structures | **Time:** 6h total

[Back to Index](../README.md) | [Previous: Strings](../02-Strings/README.md) | [Next: Linked List](../04-Linked-List/README.md)

---

## Overview

Recursion breaks complex problems into smaller, self-similar subproblems. Each recursive call reduces the problem size until a **base case** is reached. This module covers recursion fundamentals, the call stack mechanics, and backtracking patterns.

### Why Recursion Matters

- **Natural solution** for problems with recursive structure (trees, graphs, divide-and-conquer)
- **Backtracking** relies entirely on recursion + undo
- **Dynamic programming** starts with recursive solutions then optimizes
- **Interview favorite** — many classic problems have elegant recursive solutions

---

## Files in This Module

| # | File | Description | Time |
|---|------|-------------|------|
| 1 | [Fundamentals.md](./Fundamentals.md) | What is recursion, base case, recursion trees, factorial, fibonacci, power | 1.5h |
| 2 | [Call-Stack.md](./Call-Stack.md) | How recursion uses the stack, stack frames, tail recursion, recursion vs iteration | 1h |
| 3 | [Backtracking-Intro.md](./Backtracking-Intro.md) | Backtracking pattern, subsets, permutations, combinations, N-Queens intro | 1.5h |
| 4 | [Problems.md](./Problems.md) | 9 curated problems (Easy, Medium, Hard) with solutions | 1h |

---

## Prerequisites

Before starting this module, ensure you are comfortable with:

- **02-Strings**: Basic string operations, slicing, iteration
- **Python basics**: Functions, return values, parameters
- **Time complexity**: Big-O notation

### Key Python Concepts for Recursion

```python
# Python default recursion limit
import sys
sys.getrecursionlimit()  # Default: 1000

# Increase recursion limit (use carefully!)
sys.setrecursionlimit(10_000)

# Every recursive function needs:
# 1. Base case (stopping condition)
# 2. Recursive case (function calls itself)
# 3. Progress toward base case
```

---

## Recursion Complexity Cheat Sheet

| Algorithm | Time | Space | Notes |
|-----------|------|-------|-------|
| Factorial | O(n) | O(n) | n recursive calls |
| Fibonacci (naive) | O(2ⁿ) | O(n) | Exponential! |
| Fibonacci (memoized) | O(n) | O(n) | With caching |
| Power (naive) | O(n) | O(n) | n multiplications |
| Power (fast) | O(log n) | O(log n) | Divide and conquer |
| Binary search | O(log n) | O(log n) | Recursive version |
| Tower of Hanoi | O(2ⁿ) | O(n) | Exponential |

---

## How to Use This Module

1. **Start with Fundamentals.md** — Understand base cases, recursive thinking, and recursion trees
2. **Study Call-Stack.md** — Understand what happens in memory during recursion
3. **Work through Backtracking-Intro.md** — Learn the pattern of explore-then-undo
4. **Solve Problems.md** — Apply recursion to 9 practice problems

### Study Tips

- **Draw recursion trees** for every problem before coding
- **Trace by hand** — walk through 2-3 levels of recursion
- **Think base case first** — always identify when to stop
- **Practice the pattern** — recursion is about recognizing structure, not memorizing code

---

## Common Recursion Patterns

### Pattern 1: Linear Recursion
```python
def factorial(n: int) -> int:
    if n <= 1:  # Base case
        return 1
    return n * factorial(n - 1)  # Recursive case
```

### Pattern 2: Divide and Conquer
```python
def merge_sort(arr: list) -> list:
    if len(arr) <= 1:  # Base case
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])    # Divide
    right = merge_sort(arr[mid:])   # Conquer
    return merge(left, right)       # Combine
```

### Pattern 3: Backtracking
```python
def subsets(nums: list) -> list[list[int]]:
    result: list[list[int]] = []
    def backtrack(start: int, current: list[int]):
        result.append(current[:])  # Record solution
        for i in range(start, len(nums)):
            current.append(nums[i])      # Explore
            backtrack(i + 1, current)     # Recurse
            current.pop()                 # Undo
    backtrack(0, [])
    return result
```

---

## Common Pitfalls

```python
# BAD: No base case → infinite recursion → stack overflow
def infinite(n: int) -> int:
    return infinite(n - 1)

# BAD: Not making progress toward base case
def no_progress(n: int) -> int:
    if n == 0:
        return 0
    return no_progress(n)  # Same n forever!

# BAD: Forgetting to return
def forgot_return(n: int) -> int:
    if n == 0:
        return 0
    forgot_return(n - 1)  # Missing return!

# GOOD: Clear base case and progress
def good_recursion(n: int) -> int:
    if n == 0:  # Base case
        return 0
    return n + good_recursion(n - 1)  # Progress toward base
```

---

## Module Goals

By the end of this module, you will be able to:

- [ ] Write recursive functions with correct base and recursive cases
- [ ] Draw recursion trees and analyze time/space complexity
- [ ] Understand how Python's call stack manages recursion
- [ ] Identify when tail recursion can be converted to iteration
- [ ] Apply the backtracking pattern (explore → recurse → undo)
- [ ] Solve problems using subsets, permutations, and combinations patterns
- [ ] Implement N-Queens using backtracking

---

## Recursion vs Iteration

```
Recursion:                    Iteration:
  ✓ Elegant for tree/graph      ✓ More memory efficient
  ✓ Natural for backtracking    ✓ No stack overflow risk
  ✓ Easier to reason about      ✓ Can be faster in practice
  ✗ Stack overflow risk          ✗ More complex code
  ✗ Function call overhead      ✗ Harder for recursive problems
```

---

*Estimated completion time: 6 hours. Each file is self-contained — you can work through them in any order, but following the sequence is recommended for building understanding incrementally.*
