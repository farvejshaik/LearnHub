# Dynamic Programming: Tabulation

> Master the bottom-up approach with table filling and space optimization.

**Phase:** 4 - Algorithms | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Memoization.md) | [Next](./DP-Patterns.md)

---

## Table of Contents

1. [What is Tabulation?](#what-is-tabulation)
2. [Bottom-Up Approach](#bottom-up-approach)
3. [Table Filling](#table-filling)
4. [Space Optimization](#space-optimization)
5. [Fibonacci Examples](#fibonacci-examples)
6. [Coin Change Problem](#coin-change-problem)
7. [Visual ASCII Tables](#visual-ascii-tables)

---

## What is Tabulation?

> **Definition:** Tabulation is a bottom-up DP technique where you solve subproblems iteratively, storing results in a table, and building up to the final solution.

### Key Characteristics

```
Tabulation:

1. Start with smallest subproblems
2. Solve each subproblem once
3. Store results in table
4. Build up to final solution

  ┌─────────────────────────────────────┐
  │ Table: dp[0] → dp[1] → ... → dp[n] │
  │                                     │
  │ Fill in order: 0, 1, 2, ..., n     │
  │ Each dp[i] depends on previous     │
  └─────────────────────────────────────┘
```

### Tabulation vs Memoization

| Aspect | Tabulation | Memoization |
|--------|------------|-------------|
| **Direction** | Bottom-up | Top-down |
| **Order** | Iterative, defined | Recursive, dynamic |
| **Stack** | No stack usage | Uses call stack |
| **All subproblems** | Yes | Only needed ones |
| **Performance** | Often faster | Function call overhead |
| **Space optimization** | Easy to optimize | Harder |

---

## Bottom-Up Approach

### General Steps

```
1. DEFINE STATE
   - What does dp[i] represent?
   
2. BASE CASES
   - What are dp[0], dp[1], etc.?
   
3. TRANSITION
   - How to compute dp[i] from smaller subproblems?
   
4. COMPUTATION ORDER
   - What order to fill the table?
   
5. RETURN ANSWER
   - What's the final answer?
```

### Example: Climbing Stairs

```python
def climb_stairs(n: int) -> int:
    """
    Count ways to climb n stairs.
    
    Args:
        n: Number of stairs
    
    Returns:
        Number of ways
    
    Time: O(n)
    Space: O(n)
    """
    if n <= 1:
        return 1
    
    # Step 1: Define dp array
    # dp[i] = number of ways to reach step i
    dp = [0] * (n + 1)
    
    # Step 2: Base cases
    dp[0] = 1  # 1 way to be at step 0 (start)
    dp[1] = 1  # 1 way to reach step 1
    
    # Step 3: Fill table
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    
    # Step 4: Return answer
    return dp[n]
```

---

## Table Filling

### Visual: Climbing Stairs Table

```
Problem: climb_stairs(5)

Table: dp[0..5]

Initial:
  Index:  0  1  2  3  4  5
  Value: [1, 1, 0, 0, 0, 0]

Fill dp[2]:
  dp[2] = dp[1] + dp[0] = 1 + 1 = 2
  Value: [1, 1, 2, 0, 0, 0]

Fill dp[3]:
  dp[3] = dp[2] + dp[1] = 2 + 1 = 3
  Value: [1, 1, 2, 3, 0, 0]

Fill dp[4]:
  dp[4] = dp[3] + dp[2] = 3 + 2 = 5
  Value: [1, 1, 2, 3, 5, 0]

Fill dp[5]:
  dp[5] = dp[4] + dp[3] = 5 + 3 = 8
  Value: [1, 1, 2, 3, 5, 8]

Answer: dp[5] = 8
```

### ASCII Table Progression

```
Step-by-step visualization:

Step 0: [1, 1, -, -, -, -]  Base cases
Step 1: [1, 1, 2, -, -, -]  dp[2] = dp[1] + dp[0]
Step 2: [1, 1, 2, 3, -, -]  dp[3] = dp[2] + dp[1]
Step 3: [1, 1, 2, 3, 5, -]  dp[4] = dp[3] + dp[2]
Step 4: [1, 1, 2, 3, 5, 8]  dp[5] = dp[4] + dp[3]

Done! Answer: 8
```

---

## Space Optimization

Many DP problems can be optimized from O(n) to O(1) space.

### Pattern: Only Need Previous k Values

```python
def climb_stairs_optimized(n: int) -> int:
    """
    Space-optimized climbing stairs.
    
    Args:
        n: Number of stairs
    
    Returns:
        Number of ways
    
    Time: O(n)
    Space: O(1)
    """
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

### Visual: Space Optimization

```
Original DP (O(n) space):
  dp = [1, 1, 2, 3, 5, 8]

Space Optimized (O(1) space):
  prev2, prev1 = 1, 1
  
  i=2: current = 1+1 = 2  → prev2=1, prev1=2
  i=3: current = 2+1 = 3  → prev2=2, prev1=3
  i=4: current = 3+2 = 5  → prev2=3, prev1=5
  i=5: current = 5+3 = 8  → prev2=5, prev1=8
  
  Answer: 8
```

### General Space Optimization Template

```python
def solve_optimized(n: int) -> int:
    """Space-optimized DP template."""
    # Base cases
    if n == 0:
        return base_case_0
    if n == 1:
        return base_case_1
    
    # Only store needed previous values
    prev2 = base_case_0
    prev1 = base_case_1
    
    for i in range(2, n + 1):
        current = f(prev1, prev2)
        prev2 = prev1
        prev1 = current
    
    return prev1
```

---

## Fibonacci Examples

### Complete Comparison

```python
from functools import lru_cache
import time

# 1. Tabulation (Bottom-Up) - O(n) time, O(n) space
def fib_tabulation(n: int) -> int:
    """Bottom-up tabulation."""
    if n <= 1:
        return n
    
    dp = [0] * (n + 1)
    dp[1] = 1
    
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    
    return dp[n]

# 2. Space Optimized - O(n) time, O(1) space
def fib_optimized(n: int) -> int:
    """Space-optimized bottom-up."""
    if n <= 1:
        return n
    
    prev2, prev1 = 0, 1
    
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev2 + prev1
    
    return prev1

# 3. Memoization (Top-Down) - O(n) time, O(n) space
@lru_cache(maxsize=None)
def fib_memoization(n: int) -> int:
    """Top-down with memoization."""
    if n <= 1:
        return n
    return fib_memoization(n - 1) + fib_memoization(n - 2)
```

### Performance Comparison

```
n = 50:

Tabulation:      ~0.00001s (O(n) time, O(n) space)
Optimized:       ~0.00001s (O(n) time, O(1) space)
Memoization:     ~0.00002s (O(n) time, O(n) space)

All are fast! But optimized uses least memory.
```

### Visual: Fibonacci Table

```
fib(5):

Table building:
  dp[0] = 0
  dp[1] = 1
  dp[2] = dp[1] + dp[0] = 1
  dp[3] = dp[2] + dp[1] = 2
  dp[4] = dp[3] + dp[2] = 3
  dp[5] = dp[4] + dp[3] = 5

  Index:  0  1  2  3  4  5
  Value: [0, 1, 1, 2, 3, 5]

Answer: 5
```

---

## Coin Change Problem

### Problem Statement

Given coins of different denominations and a target amount, find the minimum number of coins needed.

### Solution 1: Tabulation

```python
def coin_change(coins: list[int], amount: int) -> int:
    """
    Find minimum coins to make amount.
    
    Args:
        coins: List of coin denominations
        amount: Target amount
    
    Returns:
        Minimum coins needed, or -1 if impossible
    
    Time: O(amount * len(coins))
    Space: O(amount)
    """
    # Initialize with infinity (impossible)
    dp = [float('inf')] * (amount + 1)
    
    # Base case: 0 coins needed for amount 0
    dp[0] = 0
    
    # Fill table
    for i in range(1, amount + 1):
        for coin in coins:
            if coin <= i:
                dp[i] = min(dp[i], dp[i - coin] + 1)
    
    return dp[amount] if dp[amount] != float('inf') else -1


# Test
print(coin_change([1, 5, 10, 25], 30))  # Output: 2 (25 + 5)
print(coin_change([2], 3))  # Output: -1
```

### Visual: Coin Change Table

```
coins = [1, 2, 5], amount = 5

dp[0..5] initialized:
  Index:  0  1  2  3  4  5
  Value: [0, ∞, ∞, ∞, ∞, ∞]

Fill dp[1]:
  coin=1: dp[1] = min(∞, dp[0]+1) = 1
  Value: [0, 1, ∞, ∞, ∞, ∞]

Fill dp[2]:
  coin=1: dp[2] = min(∞, dp[1]+1) = 2
  coin=2: dp[2] = min(2, dp[0]+1) = 1
  Value: [0, 1, 1, ∞, ∞, ∞]

Fill dp[3]:
  coin=1: dp[3] = min(∞, dp[2]+1) = 2
  coin=2: dp[3] = min(2, dp[1]+1) = 2
  Value: [0, 1, 1, 2, ∞, ∞]

Fill dp[4]:
  coin=1: dp[4] = min(∞, dp[3]+1) = 3
  coin=2: dp[4] = min(3, dp[2]+1) = 2
  Value: [0, 1, 1, 2, 2, ∞]

Fill dp[5]:
  coin=1: dp[5] = min(∞, dp[4]+1) = 3
  coin=2: dp[5] = min(3, dp[3]+1) = 3
  coin=5: dp[5] = min(3, dp[0]+1) = 1
  Value: [0, 1, 1, 2, 2, 1]

Answer: dp[5] = 1 (one coin of value 5)
```

### Solution 2: With Path Reconstruction

```python
def coin_change_with_path(coins: list[int], amount: int) -> tuple[int, list[int]]:
    """
    Find minimum coins and which coins are used.
    
    Args:
        coins: List of coin denominations
        amount: Target amount
    
    Returns:
        Tuple of (minimum coins, list of coins used)
    
    Time: O(amount * len(coins))
    Space: O(amount)
    """
    dp = [float('inf')] * (amount + 1)
    parent = [-1] * (amount + 1)
    
    dp[0] = 0
    
    for i in range(1, amount + 1):
        for coin in coins:
            if coin <= i and dp[i - coin] + 1 < dp[i]:
                dp[i] = dp[i - coin] + 1
                parent[i] = coin
    
    if dp[amount] == float('inf'):
        return -1, []
    
    # Reconstruct path
    result = []
    current = amount
    while current > 0:
        result.append(parent[current])
        current -= current - parent[current]
    
    return dp[amount], result


# Test
coins, path = coin_change_with_path([1, 5, 10, 25], 30)
print(f"Minimum coins: {coins}")  # Output: 2
print(f"Coins used: {path}")  # Output: [5, 25]
```

---

## Visual ASCII Tables

### 2D Table Example: Unique Paths

```python
def unique_paths(m: int, n: int) -> int:
    """
    Count unique paths in grid.
    
    Args:
        m: Number of rows
        n: Number of columns
    
    Returns:
        Number of unique paths
    
    Time: O(m * n)
    Space: O(m * n)
    """
    dp = [[1] * n for _ in range(m)]
    
    for i in range(1, m):
        for j in range(1, n):
            dp[i][j] = dp[i-1][j] + dp[i][j-1]
    
    return dp[m-1][n-1]
```

### Visual: Unique Paths Table

```
Grid: 3x3

Initial:
  ┌───┬───┬───┐
  │ 1 │ 1 │ 1 │
  ├───┼───┼───┤
  │ 1 │   │   │
  ├───┼───┼───┤
  │ 1 │   │   │
  └───┴───┴───┘

Fill dp[1][1]:
  dp[1][1] = dp[0][1] + dp[1][0] = 1 + 1 = 2
  ┌───┬───┬───┐
  │ 1 │ 1 │ 1 │
  ├───┼───┼───┤
  │ 1 │ 2 │   │
  ├───┼───┼───┤
  │ 1 │   │   │
  └───┴───┴───┘

Fill dp[1][2]:
  dp[1][2] = dp[0][2] + dp[1][1] = 1 + 2 = 3
  ┌───┬───┬───┐
  │ 1 │ 1 │ 1 │
  ├───┼───┼───┤
  │ 1 │ 2 │ 3 │
  ├───┼───┼───┤
  │ 1 │   │   │
  └───┴───┴───┘

Fill dp[2][1]:
  dp[2][1] = dp[1][1] + dp[2][0] = 2 + 1 = 3
  ┌───┬───┬───┐
  │ 1 │ 1 │ 1 │
  ├───┼───┼───┤
  │ 1 │ 2 │ 3 │
  ├───┼───┼───┤
  │ 1 │ 3 │   │
  └───┴───┴───┘

Fill dp[2][2]:
  dp[2][2] = dp[1][2] + dp[2][1] = 3 + 3 = 6
  ┌───┬───┬───┐
  │ 1 │ 1 │ 1 │
  ├───┼───┼───┤
  │ 1 │ 2 │ 3 │
  ├───┼───┼───┤
  │ 1 │ 3 │ 6 │
  └───┴───┴───┘

Answer: 6
```

---

## Summary

| Concept | Key Point |
|---------|-----------|
| **Tabulation** | Bottom-up, iterative |
| **Table Filling** | Fill in dependency order |
| **Space Optimization** | Often O(n) → O(1) |
| **2D Tables** | For problems with 2 dimensions |

---

## Next Steps

Learn common DP patterns in [DP-Patterns.md](./DP-Patterns.md).

---

*Total estimated time: 1 hour*
