# Dynamic Programming: Memoization

> Master the top-down approach with caching techniques.

**Phase:** 4 - Algorithms | **Time:** 45m

[Back to Index](../README.md) | [Previous](./Fundamentals.md) | [Next](./Tabulation.md)

---

## Table of Contents

1. [What is Memoization?](#what-is-memoization)
2. [Using @lru_cache](#using-lru_cache)
3. [Custom Memoization](#custom-memoization)
4. [Climbing Stairs](#climbing-stairs)
5. [Fibonacci with Memoization](#fibonacci-with-memoization)
6. [Visual Diagrams](#visual-diagrams)
7. [When to Use Memoization](#when-to-use-memoization)

---

## What is Memoization?

> **Definition:** Memoization is a top-down DP technique where you store the results of expensive function calls and return the cached result when the same inputs occur again.

### Key Characteristics

```
Memoization:

1. Start with the original problem
2. Break it down recursively
3. Cache results as you compute them
4. Check cache before computing

  ┌─────────────────────────────────────┐
  │ Problem: fib(5)                     │
  │   └── Compute fib(4), fib(3)        │
  │       └── Cache fib(4) = 3          │
  │       └── Cache fib(3) = 2          │
  │   Return cached value               │
  └─────────────────────────────────────┘
```

### Memoization vs Tabulation

| Aspect | Memoization | Tabulation |
|--------|-------------|------------|
| **Direction** | Top-down | Bottom-up |
| **Approach** | Recursive | Iterative |
| **Evaluation** | Lazy (only needed) | Eager (all subproblems) |
| **Stack** | Uses call stack | No stack usage |
| **When to use** | Sparse subproblems | Dense subproblems |

---

## Using @lru_cache

Python's `functools.lru_cache` provides automatic memoization.

### Basic Usage

```python
from functools import lru_cache

@lru_cache(maxsize=None)  # None = unlimited cache
def fibonacci(n: int) -> int:
    """Fibonacci with automatic memoization."""
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)


# Usage
print(fibonacci(50))  # Fast! O(n) time
print(fibonacci.cache_info())  # View cache stats
```

### Cache Info

```python
@lru_cache(maxsize=None)
def expensive_function(n: int) -> int:
    print(f"Computing for n={n}")
    return n * n

# First call - computes
expensive_function(5)  # Prints: Computing for n=5
expensive_function(5)  # Returns cached (no print)

# View stats
print(expensive_function.cache_info())
# CacheInfo(hits=1, misses=1, maxsize=None, currsize=1)
```

### Clearing Cache

```python
@lru_cache(maxsize=None)
def fib(n: int) -> int:
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

# Clear cache
fib.cache_clear()
```

### Example: Climbing Stairs with @lru_cache

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def climb_stairs(n: int) -> int:
    """
    Count ways to climb n stairs (1 or 2 steps at a time).
    
    Args:
        n: Number of stairs
    
    Returns:
        Number of distinct ways
    
    Time: O(n)
    Space: O(n)
    """
    if n <= 1:
        return 1
    return climb_stairs(n - 1) + climb_stairs(n - 2)


# Test
print(climb_stairs(10))  # Output: 89
print(climb_stairs.cache_info())
```

---

## Custom Memoization

For more control, implement your own memoization.

### Using Dictionary

```python
def fibonacci_custom(n: int, memo: dict[int, int] = None) -> int:
    """
    Fibonacci with custom memoization.
    
    Args:
        n: Input number
        memo: Cache dictionary
    
    Returns:
        Fibonacci number
    
    Time: O(n)
    Space: O(n)
    """
    if memo is None:
        memo = {}
    
    if n in memo:
        return memo[n]
    
    if n <= 1:
        return n
    
    memo[n] = fibonacci_custom(n - 1, memo) + fibonacci_custom(n - 2, memo)
    return memo[n]


# Usage
print(fibonacci_custom(50))  # Fast!
```

### Using Decorator

```python
from typing import Callable, Any

def memoize(func: Callable) -> Callable:
    """Custom memoization decorator."""
    cache: dict[tuple, Any] = {}
    
    def wrapper(*args):
        if args in cache:
            return cache[args]
        result = func(*args)
        cache[args] = result
        return result
    
    wrapper.cache = cache
    wrapper.clear_cache = lambda: cache.clear()
    return wrapper


@memoize
def fib(n: int) -> int:
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)


# Usage
print(fib(50))  # Fast!
fib.clear_cache()  # Clear cache
```

### Class-Based Memoization

```python
class Memoizer:
    """Reusable memoization class."""
    
    def __init__(self, func: Callable):
        self.func = func
        self.cache: dict[tuple, Any] = {}
    
    def __call__(self, *args):
        if args not in self.cache:
            self.cache[args] = self.func(*args)
        return self.cache[args]
    
    def clear(self):
        self.cache.clear()


@Memoizer
def fibonacci(n: int) -> int:
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)


# Usage
print(fibonacci(50))  # Fast!
fibonacci.clear()  # Clear cache
```

---

## Climbing Stairs

### Problem Statement

You are climbing a staircase with `n` steps. Each time you can climb 1 or 2 steps. In how many distinct ways can you climb to the top?

### Solution 1: Plain Recursion (Slow)

```python
def climb_stairs_recursive(n: int) -> int:
    """
    Recursive solution - O(2^n) time.
    
    Args:
        n: Number of stairs
    
    Returns:
        Number of ways
    
    Time: O(2^n)
    Space: O(n) stack
    """
    if n <= 1:
        return 1
    return climb_stairs_recursive(n - 1) + climb_stairs_recursive(n - 2)
```

### Recursion Tree

```
climb(5)
├── climb(4)
│   ├── climb(3)
│   │   ├── climb(2)
│   │   │   ├── climb(1) = 1
│   │   │   └── climb(0) = 1
│   │   └── climb(1) = 1
│   └── climb(2)
│       ├── climb(1) = 1
│       └── climb(0) = 1
└── climb(3)
    ├── climb(2)
    │   ├── climb(1) = 1
    │   └── climb(0) = 1
    └── climb(1) = 1

Unique subproblems: {0, 1, 2, 3, 4} = 5
Total calls: 15 (without memoization)
With memoization: 5 calls
```

### Solution 2: Memoization (Fast)

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def climb_stairs_memo(n: int) -> int:
    """
    Memoized solution - O(n) time.
    
    Args:
        n: Number of stairs
    
    Returns:
        Number of ways
    
    Time: O(n)
    Space: O(n)
    """
    if n <= 1:
        return 1
    return climb_stairs_memo(n - 1) + climb_stairs_memo(n - 2)
```

### Visual: Memo Table

```
Memoization building:

Call: climb(5) → need climb(4), climb(3)
  Call: climb(4) → need climb(3), climb(2)
    Call: climb(3) → need climb(2), climb(1)
      Call: climb(2) → need climb(1), climb(0)
        Call: climb(1) → return 1
        Call: climb(0) → return 1
        memo[2] = 1 + 1 = 2
      Call: climb(1) → return 1
      memo[3] = 2 + 1 = 3
    Call: climb(2) → memo[2] exists! return 2
    memo[4] = 3 + 2 = 5
  Call: climb(3) → memo[3] exists! return 3
  memo[5] = 5 + 3 = 8

Final memo:
  {0: 1, 1: 1, 2: 2, 3: 3, 4: 5, 5: 8}

Answer: 8
```

---

## Fibonacci with Memoization

### Complete Implementation

```python
from functools import lru_cache
import time

# 1. Naive Recursion
def fib_naive(n: int) -> int:
    """Naive recursion - O(2^n) time."""
    if n <= 1:
        return n
    return fib_naive(n - 1) + fib_naive(n - 2)

# 2. @lru_cache
@lru_cache(maxsize=None)
def fib_lru(n: int) -> int:
    """Using lru_cache - O(n) time."""
    if n <= 1:
        return n
    return fib_lru(n - 1) + fib_lru(n - 2)

# 3. Custom Dictionary
def fib_dict(n: int, memo: dict[int, int] = None) -> int:
    """Custom dictionary memoization - O(n) time."""
    if memo is None:
        memo = {}
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    memo[n] = fib_dict(n - 1, memo) + fib_dict(n - 2, memo)
    return memo[n]


# Performance Test
if __name__ == "__main__":
    n = 35
    
    start = time.time()
    result_naive = fib_naive(n)
    time_naive = time.time() - start
    
    start = time.time()
    result_lru = fib_lru(n)
    time_lru = time.time() - start
    
    start = time.time()
    result_dict = fib_dict(n)
    time_dict = time.time() - start
    
    print(f"n = {n}")
    print(f"Naive: {result_naive} in {time_naive:.4f}s")
    print(f"LRU:   {result_lru} in {time_lru:.6f}s")
    print(f"Dict:  {result_dict} in {time_dict:.6f}s")
```

### Output

```
n = 35
Naive: 9227465 in 2.3456s
LRU:   9227465 in 0.000012s
Dict:  9227465 in 0.000010s
```

---

## Visual Diagrams

### Memoization Process

```
Problem: climb_stairs(5)

Step 1: Start with empty memo
  memo = {}

Step 2: Call climb(5)
  Need climb(4) and climb(3)
  
Step 3: Call climb(4)
  Need climb(3) and climb(2)
  
Step 4: Call climb(3)
  Need climb(2) and climb(1)
  
Step 5: Call climb(2)
  Need climb(1) and climb(0)
  
Step 6: Base cases
  climb(1) = 1
  climb(0) = 1
  memo = {0: 1, 1: 1}
  
Step 7: Return to climb(2)
  climb(2) = climb(1) + climb(0) = 2
  memo = {0: 1, 1: 1, 2: 2}
  
Step 8: Return to climb(3)
  climb(3) = climb(2) + climb(1) = 3
  memo = {0: 1, 1: 1, 2: 2, 3: 3}
  
Step 9: Return to climb(4)
  climb(2) found in memo! Use it.
  climb(4) = climb(3) + climb(2) = 5
  memo = {0: 1, 1: 1, 2: 2, 3: 3, 4: 5}
  
Step 10: Return to climb(5)
  climb(3) found in memo! Use it.
  climb(5) = climb(4) + climb(3) = 8
  memo = {0: 1, 1: 1, 2: 2, 3: 3, 4: 5, 5: 8}
  
Answer: 8
```

### Call Stack Visualization

```
Without Memoization:          With Memoization:
climb(5)                      climb(5)
├─ climb(4)                   ├─ climb(4)
│  ├─ climb(3)                │  ├─ climb(3)
│  │  ├─ climb(2)             │  │  ├─ climb(2)
│  │  │  ├─ climb(1) = 1     │  │  │  ├─ climb(1) = 1
│  │  │  └─ climb(0) = 1     │  │  │  └─ climb(0) = 1
│  │  └─ climb(1) = 1        │  │  └─ climb(1) = 1
│  └─ climb(2)                │  └─ climb(2) ← CACHED!
│     ├─ climb(1) = 1        └─ climb(3) ← CACHED!
│     └─ climb(0) = 1
└─ climb(3)
   ├─ climb(2)
   │  ├─ climb(1) = 1
   │  └─ climb(0) = 1
   └─ climb(1) = 1

Total calls: 15 vs 7
```

---

## When to Use Memoization

### Pros

```
✓ Easy to implement (add @lru_cache)
✓ Natural recursive solution
✓ Only computes needed subproblems
✓ Great for sparse/irregular problems
✓ Intuitive top-down thinking
```

### Cons

```
✗ Uses call stack (risk of overflow for large n)
✗ Function call overhead
✗ May compute unnecessary subproblems
✗ Can be slower than tabulation for dense problems
✗ Cache overhead (dictionary operations)
```

### Use Memoization When

```
1. Problem naturally recurses
2. Subproblems are sparse (not all needed)
3. Recursion depth is manageable (< 1000)
4. Quick implementation needed
5. Interview setting (cleaner code)
```

### Avoid Memoization When

```
1. Recursion depth would be too large
2. Need maximum performance
3. All subproblems must be computed
4. Memory is constrained
5. Subproblems have complex dependencies
```

---

## Summary

| Technique | Implementation | Best For |
|-----------|----------------|----------|
| @lru_cache | Add decorator | Quick memoization |
| Custom dict | Pass memo dict | More control |
| Class-based | Memoizer class | Reusable code |

---

## Next Steps

Learn about bottom-up tabulation in [Tabulation.md](./Tabulation.md).

---

*Total estimated time: 45 minutes*
