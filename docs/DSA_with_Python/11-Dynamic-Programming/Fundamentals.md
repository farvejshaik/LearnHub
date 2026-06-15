# Dynamic Programming: Fundamentals

> Understand what DP is, why it works, and how to convert recursion to DP.

**Phase:** 4 - Algorithms | **Time:** 1h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Memoization.md)

---

## Table of Contents

1. [What is Dynamic Programming?](#what-is-dynamic-programming)
2. [Optimal Substructure](#optimal-substructure)
3. [Overlapping Subproblems](#overlapping-subproblems)
4. [Recursion to DP](#recursion-to-dp)
5. [Fibonacci Examples](#fibonacci-examples)
6. [DP vs Greedy vs Recursion](#dp-vs-greedy-vs-recursion)

---

## What is Dynamic Programming?

> **Definition:** Dynamic Programming is an algorithmic technique that solves complex problems by breaking them into simpler subproblems, solving each subproblem only once, and storing their solutions.

### Key Components

```
Dynamic Programming requires:

1. OPTIMAL SUBSTRUCTURE
   - Optimal solution contains optimal sub-solutions
   
2. OVERLAPPING SUBPROBLEMS
   - Same subproblems are solved repeatedly
   
3. STORAGE
   - Cache solutions to avoid recomputation
```

### When to Use DP?

```
Problem has these properties?
  ├── Yes → Use DP
  │   ├── Optimal substructure ✓
  │   ├── Overlapping subproblems ✓
  │   └── Can define subproblems recursively
  │
  └── No → Consider other approaches
      ├── Greedy (no overlapping subproblems)
      ├── Divide & Conquer (independent subproblems)
      └── Backtracking (need all solutions)
```

---

## Optimal Substructure

> **Definition:** A problem has optimal substructure if an optimal solution can be constructed from optimal solutions of its subproblems.

### Formal Statement

Let `P` be a problem of size `n`.
Let `S₁, S₂, ..., Sₖ` be subproblems of size `n₁, n₂, ..., nₖ`.

If `OPT(P) = f(OPT(S₁), OPT(S₂), ..., OPT(Sₖ))`,
then `P` has optimal substructure.

### Visual Example: Shortest Path

```
Graph:
    A ---4--- B ---2--- C
    |         |         |
    1         5         3
    |         |         |
    D ---6--- E ---1--- F

Shortest path from A to F:
  OPT(A→F) = min(
      OPT(A→B) + OPT(B→F),
      OPT(A→D) + OPT(D→F),
      OPT(A→B→E) + OPT(E→F),
      ...
  )
  
  = min(4+3, 1+6, 4+5+1, ...)
  = 7 (A→B→C→F)

This is OPTIMAL SUBSTRUCTURE:
  The optimal path A→F uses optimal paths A→B and B→F
```

### Example: Coin Change

```
Problem: Make amount 11 using coins [1, 2, 5]

OPT(11) = 1 + OPT(10)    # Use 1
         = 1 + 1 + OPT(9) # Use another 1
         = ...
         
Better:
OPT(11) = 1 + OPT(10)    # Use 1
         = 2 + OPT(9)     # Use 2
         = 5 + OPT(6)     # Use 5
         
The optimal solution uses:
  OPT(11) = 5 + OPT(6)
           = 5 + 5 + OPT(1)
           = 5 + 5 + 1
           = 3 coins ✓
```

---

## Overlapping Subproblems

> **Definition:** A problem has overlapping subproblems if the same subproblems are solved multiple times.

### Visual Example: Fibonacci Tree

```
Fibonacci(5) Recursion Tree:

                    fib(5)
                   /      \
              fib(4)       fib(3)
             /     \       /     \
         fib(3)  fib(2) fib(2) fib(1)
         /   \     |      |
     fib(2) fib(1) fib(1) fib(0)
       |
   fib(1) fib(0)

Subproblems computed:
  fib(3): 2 times ← OVERLAP!
  fib(2): 3 times ← OVERLAP!
  fib(1): 5 times ← OVERLAP!
  
Without DP: O(2ⁿ) time
With DP:    O(n) time
```

### Problem vs Solution

```
PROBLEM:
  Recursion recomputes same subproblems
  fib(5) → fib(4) → fib(3) → fib(2) → fib(1)
  fib(5) → fib(4) → fib(3) → fib(2) → fib(1)
                     ↑
              Same subproblem!

SOLUTION (DP):
  Store computed results
  if fib(n) in cache:
      return cache[fib(n)]
  else:
      result = compute_fib(n)
      cache[fib(n)] = result
      return result
```

---

## Recursion to DP

### Step-by-Step Conversion

```
Step 1: Write recursive solution
Step 2: Identify overlapping subproblems
Step 3: Add memoization (top-down)
   OR
Step 3: Convert to iterative (bottom-up)

Step 4: Optimize space if possible
```

### Example: Climbing Stairs

**Step 1: Recursive Solution**

```python
def climb_stairs_recursive(n: int) -> int:
    """Recursive solution - exponential time."""
    if n <= 1:
        return 1
    return climb_stairs_recursive(n - 1) + climb_stairs_recursive(n - 2)
```

**Step 2: Draw Recursion Tree**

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

Total calls: 15 (but only 6 unique subproblems!)
```

**Step 3: Add Memoization**

```python
def climb_stairs_memo(n: int, memo: dict[int, int] = None) -> int:
    """Top-down with memoization."""
    if memo is None:
        memo = {}
    
    if n in memo:
        return memo[n]
    
    if n <= 1:
        return 1
    
    memo[n] = climb_stairs_memo(n - 1, memo) + climb_stairs_memo(n - 2, memo)
    return memo[n]
```

**Step 4: Convert to Tabulation**

```python
def climb_stairs_tab(n: int) -> int:
    """Bottom-up tabulation."""
    if n <= 1:
        return 1
    
    dp = [0] * (n + 1)
    dp[0] = 1
    dp[1] = 1
    
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    
    return dp[n]
```

**Step 5: Optimize Space**

```python
def climb_stairs_optimized(n: int) -> int:
    """Space-optimized O(1) space."""
    if n <= 1:
        return 1
    
    prev2 = 1  # dp[i-2]
    prev1 = 1  # dp[i-1]
    
    for i in range(2, n + 1):
        current = prev1 + prev2
        prev2 = prev1
        prev1 = current
    
    return prev1
```

---

## Fibonacci Examples

### Comparison of Approaches

```python
import time
from functools import lru_cache

# 1. Naive Recursion - O(2^n) time, O(n) space
def fib_naive(n: int) -> int:
    if n <= 1:
        return n
    return fib_naive(n - 1) + fib_naive(n - 2)

# 2. Memoization (Top-Down) - O(n) time, O(n) space
@lru_cache(maxsize=None)
def fib_memo(n: int) -> int:
    if n <= 1:
        return n
    return fib_memo(n - 1) + fib_memo(n - 2)

# 3. Tabulation (Bottom-Up) - O(n) time, O(n) space
def fib_tab(n: int) -> int:
    if n <= 1:
        return n
    
    dp = [0] * (n + 1)
    dp[1] = 1
    
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    
    return dp[n]

# 4. Space Optimized - O(n) time, O(1) space
def fib_optimized(n: int) -> int:
    if n <= 1:
        return n
    
    prev2, prev1 = 0, 1
    
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev2 + prev1
    
    return prev1
```

### Performance Comparison

```
n = 35:

Naive Recursion:  ~2.5 seconds (2^35 operations)
Memoization:      ~0.001 seconds (35 operations)
Tabulation:       ~0.001 seconds (35 operations)
Optimized:        ~0.001 seconds (35 operations)

Speedup: 2500x faster!
```

### Visual: DP Table for Fibonacci

```
fib(5):
Index:  0  1  2  3  4  5
Value: [0, 1, 1, 2, 3, 5]

Building table:
  dp[0] = 0 (base case)
  dp[1] = 1 (base case)
  dp[2] = dp[1] + dp[0] = 1 + 0 = 1
  dp[3] = dp[2] + dp[1] = 1 + 1 = 2
  dp[4] = dp[3] + dp[2] = 2 + 1 = 3
  dp[5] = dp[4] + dp[3] = 3 + 2 = 5

Answer: dp[5] = 5
```

---

## DP vs Greedy vs Recursion

| Aspect | Recursion | Greedy | DP |
|--------|-----------|--------|-----|
| **Approach** | Divide & Conquer | Local optimization | Optimize subproblems |
| **Time** | Often exponential | Usually O(n log n) | Usually O(n²) or O(n³) |
| **Space** | O(n) stack | O(1) | O(n) or O(n²) |
| **Correctness** | Always optimal | Sometimes optimal | Always optimal |
| **When to use** | Simple problems | Greedy choice property | Overlapping subproblems |

### Decision Flowchart

```
                    ┌─────────────────┐
                    │ Complex Problem │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │ Optimal         │
                    │ substructure?   │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │ YES          │              │ NO
              ▼              │              ▼
     ┌────────────────┐     │     ┌────────────────┐
     │ Overlapping    │     │     │ Try other      │
     │ subproblems?   │     │     │ approaches     │
     └────────┬───────┘     │     └────────────────┘
              │              │
    ┌─────────┼─────────┐   │
    │ YES     │         │ NO│
    ▼         │         ▼   │
┌───────┐    │   ┌──────────┐
│ Use DP│    │   │ Use      │
└───────┘    │   │ Greedy   │
             │   └──────────┘
             ▼
     ┌────────────────┐
     │ Greedy choice  │
     │ property?      │
     └────────┬───────┘
              │
    ┌─────────┼─────────┐
    │ YES     │         │ NO
    ▼         │         ▼
┌───────┐    │   ┌───────┐
│ Greedy│    │   │ Use DP│
└───────┘    │   └───────┘
             │
             ▼
        ┌─────────┐
        │ Use DP  │
        └─────────┘
```

---

## DP Framework

### General Steps

```
1. DEFINE SUBPROBLEMS
   - What does dp[i] represent?
   - What are the base cases?

2. WRITE RECURRENCE RELATION
   - How does dp[i] relate to smaller subproblems?

3. DETERMINE COMPUTATION ORDER
   - Bottom-up: What order to fill the table?
   - Top-down: What's the recursion structure?

4. IMPLEMENT
   - Choose memoization or tabulation
   - Code the solution

5. OPTIMIZE (Optional)
   - Can we reduce space complexity?
   - Any mathematical insights?
```

### Template

```python
def solve_dp_problem(input_data):
    # Step 1: Define dp array
    n = len(input_data)
    dp = [0] * (n + 1)
    
    # Step 2: Base cases
    dp[0] = base_value_0
    dp[1] = base_value_1
    
    # Step 3: Fill table
    for i in range(2, n + 1):
        dp[i] = f(dp[i-1], dp[i-2], ...)
    
    # Step 4: Return answer
    return dp[n]
```

---

## Common DP Patterns

### 1. Linear DP

```python
# dp[i] depends on dp[i-1], dp[i-2], etc.
# Examples: Fibonacci, Climbing Stairs, House Robber
def linear_dp(n):
    dp = [0] * (n + 1)
    dp[0], dp[1] = base_cases
    for i in range(2, n + 1):
        dp[i] = dp[i-1] + dp[i-2]
    return dp[n]
```

### 2. Grid DP

```python
# dp[i][j] depends on dp[i-1][j], dp[i][j-1], etc.
# Examples: Unique Paths, Minimum Path Sum
def grid_dp(grid):
    m, n = len(grid), len(grid[0])
    dp = [[0] * n for _ in range(m)]
    dp[0][0] = grid[0][0]
    for i in range(1, m):
        dp[i][0] = dp[i-1][0] + grid[i][0]
    for j in range(1, n):
        dp[0][j] = dp[0][j-1] + grid[0][j]
    for i in range(1, m):
        for j in range(1, n):
            dp[i][j] = min(dp[i-1][j], dp[i][j-1]) + grid[i][j]
    return dp[m-1][n-1]
```

### 3. Knapsack DP

```python
# dp[i][w] = max value using first i items with weight w
# Examples: 0/1 Knapsack, Subset Sum
def knapsack_dp(weights, values, capacity):
    n = len(weights)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(capacity + 1):
            dp[i][w] = dp[i-1][w]  # Don't take item i
            if weights[i-1] <= w:
                dp[i][w] = max(dp[i][w], 
                               dp[i-1][w-weights[i-1]] + values[i-1])
    return dp[n][capacity]
```

### 4. String DP

```python
# dp[i][j] relates to first i chars of s1 and first j chars of s2
# Examples: Longest Common Subsequence, Edit Distance
def string_dp(s1, s2):
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i-1] == s2[j-1]:
                dp[i][j] = dp[i-1][j-1] + 1
            else:
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])
    return dp[m][n]
```

---

## Summary

| Concept | Key Point |
|---------|-----------|
| **Optimal Substructure** | Problem contains optimal sub-solutions |
| **Overlapping Subproblems** | Same subproblems solved repeatedly |
| **Memoization** | Top-down with caching |
| **Tabulation** | Bottom-up with tables |
| **Space Optimization** | Often O(n) → O(1) |

---

## Next Steps

Learn about memoization techniques in [Memoization.md](./Memoization.md).

---

*Total estimated time: 1 hour*
