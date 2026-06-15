# Dynamic Programming: Common Patterns

> Master the most common DP patterns with templates and examples.

**Phase:** 4 - Algorithms | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Tabulation.md) | [Next](./Problems.md)

---

## Table of Contents

1. [Pattern Recognition Guide](#pattern-recognition-guide)
2. [Knapsack Patterns](#knapsack-patterns)
3. [Longest Common Subsequence (LCS)](#longest-common-subsequence-lcs)
4. [Longest Increasing Subsequence (LIS)](#longest-increasing-subsequence-lis)
5. [String DP](#string-dp)
6. [Grid DP](#grid-dp)
7. [Interval DP](#interval-dp)
8. [Tree DP](#tree-dp)

---

## Pattern Recognition Guide

### How to Identify DP Patterns

```
Problem Analysis:

1. Can the problem be broken into subproblems?
   └── Yes → Consider DP

2. Are subproblems overlapping?
   └── Yes → Use DP (not Divide & Conquer)

3. What is the input structure?
   ├── Array → Linear DP or Knapsack
   ├── Two strings → String DP (LCS, Edit Distance)
   ├── Grid → Grid DP
   ├── Intervals → Interval DP
   └── Tree → Tree DP

4. What are you optimizing?
   ├── Maximum or Minimum → Optimization DP
   ├── Count ways → Counting DP
   └── Yes or No → Boolean DP
```

### Pattern Quick Reference

| Pattern | Input | Example Problems |
|---------|-------|-----------------|
| **Linear DP** | 1D array | Climbing Stairs, House Robber |
| **Knapsack** | Items + capacity | 0/1 Knapsack, Subset Sum |
| **LCS** | Two strings | LCS, Edit Distance |
| **LIS** | 1D array | LIS, Russian Doll Envelopes |
| **Grid** | 2D matrix | Unique Paths, Min Path Sum |
| **Interval** | Array | Matrix Chain, Burst Balloons |
| **Tree** | Tree structure | Max Path Sum, Diameter |

---

## Knapsack Patterns

### Pattern 1: 0/1 Knapsack

Each item can be taken or left (binary choice).

```python
def knapsack_01(weights: list[int], values: list[int], capacity: int) -> int:
    """
    0/1 Knapsack problem.

    Args:
        weights: Item weights
        values: Item values
        capacity: Maximum weight

    Returns:
        Maximum value

    Time: O(n * capacity)
    Space: O(n * capacity)
    """
    n = len(weights)

    # dp[i][w] = max value using first i items with weight w
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        for w in range(capacity + 1):
            # Do not take item i
            dp[i][w] = dp[i-1][w]

            # Take item i (if it fits)
            if weights[i-1] <= w:
                dp[i][w] = max(dp[i][w],
                               dp[i-1][w-weights[i-1]] + values[i-1])

    return dp[n][capacity]
```

### Visual: 0/1 Knapsack Table

```
Items: A(w=1, v=1), B(w=3, v=4), C(w=4, v=5), D(w=5, v=7)
Capacity: 7

         Capacity
         0  1  2  3  4  5  6  7
    +---------------------------+
  0 |  0  0  0  0  0  0  0  0  |
    +---------------------------+
A   |  0  1  1  1  1  1  1  1  |
    +---------------------------+
B   |  0  1  1  4  5  5  5  5  |
    +---------------------------+
C   |  0  1  1  4  5  6  6  9  |
    +---------------------------+
D   |  0  1  1  4  5  7  8  9  |
    +---------------------------+

Answer: dp[4][7] = 9
```

### Space-Optimized 0/1 Knapsack

```python
def knapsack_01_optimized(weights: list[int], values: list[int], capacity: int) -> int:
    """Space-optimized 0/1 Knapsack - O(capacity) space."""
    n = len(weights)
    dp = [0] * (capacity + 1)

    for i in range(n):
        # Traverse backwards to avoid using item twice
        for w in range(capacity, weights[i] - 1, -1):
            dp[w] = max(dp[w], dp[w - weights[i]] + values[i])

    return dp[capacity]
```

### Pattern 2: Unbounded Knapsack

Items can be taken unlimited times.

```python
def knapsack_unbounded(weights: list[int], values: list[int], capacity: int) -> int:
    """
    Unbounded Knapsack problem.

    Args:
        weights: Item weights
        values: Item values
        capacity: Maximum weight

    Returns:
        Maximum value

    Time: O(n * capacity)
    Space: O(capacity)
    """
    dp = [0] * (capacity + 1)

    for w in range(1, capacity + 1):
        for i in range(len(weights)):
            if weights[i] <= w:
                dp[w] = max(dp[w], dp[w - weights[i]] + values[i])

    return dp[capacity]
```

### Pattern 3: Coin Change

```python
def coin_change(coins: list[int], amount: int) -> int:
    """
    Minimum coins to make amount.

    Args:
        coins: Available denominations
        amount: Target amount

    Returns:
        Minimum coins needed

    Time: O(amount * len(coins))
    Space: O(amount)
    """
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0

    for i in range(1, amount + 1):
        for coin in coins:
            if coin <= i:
                dp[i] = min(dp[i], dp[i - coin] + 1)

    return dp[amount] if dp[amount] != float('inf') else -1
```

### Pattern 4: Subset Sum

```python
def subset_sum(nums: list[int], target: int) -> bool:
    """
    Check if subset sums to target.

    Args:
        nums: List of numbers
        target: Target sum

    Returns:
        True if subset exists

    Time: O(n * target)
    Space: O(target)
    """
    dp = [False] * (target + 1)
    dp[0] = True

    for num in nums:
        for j in range(target, num - 1, -1):
            dp[j] = dp[j] or dp[j - num]

    return dp[target]
```

---

## Longest Common Subsequence (LCS)

### Problem Statement

Given two strings, find the length of their longest common subsequence.

### Solution

```python
def lcs(s1: str, s2: str) -> int:
    """
    Find length of Longest Common Subsequence.

    Args:
        s1: First string
        s2: Second string

    Returns:
        Length of LCS

    Time: O(m * n)
    Space: O(m * n)
    """
    m, n = len(s1), len(s2)

    # dp[i][j] = LCS length of s1[0:i] and s2[0:j]
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i-1] == s2[j-1]:
                dp[i][j] = dp[i-1][j-1] + 1
            else:
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])

    return dp[m][n]
```

### Visual: LCS Table

```
s1 = "ABCBDAB"
s2 = "BDCAB"

         ""  B  D  C  A  B
    +------------------------+
 "" |  0  0  0  0  0  0     |
    +------------------------+
 A  |  0  0  0  0  1  1     |
    +------------------------+
 B  |  0  1  1  1  1  2     |
    +------------------------+
 C  |  0  1  1  2  2  2     |
    +------------------------+
 B  |  0  1  1  2  2  3     |
    +------------------------+
 D  |  0  1  2  2  2  3     |
    +------------------------+
 A  |  0  1  2  2  3  3     |
    +------------------------+
 B  |  0  1  2  2  3  4     |
    +------------------------+

Answer: 4 (BCAB or BDAB)
```

### LCS with Path Reconstruction

```python
def lcs_with_path(s1: str, s2: str) -> tuple[int, str]:
    """LCS with path reconstruction."""
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i-1] == s2[j-1]:
                dp[i][j] = dp[i-1][j-1] + 1
            else:
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])

    # Reconstruct
    i, j = m, n
    result = []

    while i > 0 and j > 0:
        if s1[i-1] == s2[j-1]:
            result.append(s1[i-1])
            i -= 1
            j -= 1
        elif dp[i-1][j] > dp[i][j-1]:
            i -= 1
        else:
            j -= 1

    return dp[m][n], ''.join(reversed(result))
```

---

## Longest Increasing Subsequence (LIS)

### Problem Statement

Find the length of the longest strictly increasing subsequence.

### Solution 1: O(n^2)

```python
def lis(nums: list[int]) -> int:
    """
    Find length of Longest Increasing Subsequence.

    Args:
        nums: List of numbers

    Returns:
        Length of LIS

    Time: O(n^2)
    Space: O(n)
    """
    n = len(nums)
    dp = [1] * n  # dp[i] = LIS ending at index i

    for i in range(1, n):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)

    return max(dp)
```

### Visual: LIS Table

```
nums = [10, 9, 2, 5, 3, 7, 101, 18]

Index:  0   1  2  3  4  5   6   7
Value: [10,  9, 2, 5, 3, 7, 101, 18]
dp:    [1,  1, 1, 2, 2, 3,  4,  4]

dp[0] = 1 (10)
dp[1] = 1 (9, cannot extend 10)
dp[2] = 1 (2, cannot extend)
dp[3] = 2 (5, extends 2)
dp[4] = 2 (3, extends 2)
dp[5] = 3 (7, extends 5 or 3)
dp[6] = 4 (101, extends 7)
dp[7] = 4 (18, extends 7)

Answer: 4 (sequence: 2, 3, 7, 101 or 2, 5, 7, 101)
```

### Solution 2: O(n log n) with Binary Search

```python
from bisect import bisect_left

def lis_optimized(nums: list[int]) -> int:
    """
    Optimized LIS with binary search.

    Args:
        nums: List of numbers

    Returns:
        Length of LIS

    Time: O(n log n)
    Space: O(n)
    """
    tails = []  # tails[i] = smallest tail of all increasing subsequences of length i+1

    for num in nums:
        pos = bisect_left(tails, num)

        if pos == len(tails):
            tails.append(num)
        else:
            tails[pos] = num

    return len(tails)
```

---

## String DP

### Pattern 1: Edit Distance

```python
def edit_distance(s1: str, s2: str) -> int:
    """
    Minimum operations to convert s1 to s2.

    Args:
        s1: Source string
        s2: Target string

    Returns:
        Minimum edit distance

    Time: O(m * n)
    Space: O(m * n)
    """
    m, n = len(s1), len(s2)

    # dp[i][j] = edit distance of s1[0:i] and s2[0:j]
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    # Base cases
    for i in range(m + 1):
        dp[i][0] = i  # Delete all from s1
    for j in range(n + 1):
        dp[0][j] = j  # Insert all to s1

    # Fill table
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i-1] == s2[j-1]:
                dp[i][j] = dp[i-1][j-1]  # Characters match
            else:
                dp[i][j] = 1 + min(
                    dp[i-1][j],    # Delete
                    dp[i][j-1],    # Insert
                    dp[i-1][j-1]   # Replace
                )

    return dp[m][n]
```

### Visual: Edit Distance Table

```
s1 = "kitten"
s2 = "sitting"

         ""  s  i  t  t  i  n  g
    +-----------------------------+
 "" |  0  1  2  3  4  5  6  7  |
    +-----------------------------+
 k  |  1  1  2  3  4  5  6  7  |
    +-----------------------------+
 i  |  2  2  1  2  3  4  5  6  |
    +-----------------------------+
 t  |  3  3  2  1  2  3  4  5  |
    +-----------------------------+
 t  |  4  4  3  2  1  2  3  4  |
    +-----------------------------+
 e  |  5  5  4  3  2  2  3  4  |
    +-----------------------------+
 n  |  6  6  5  4  3  3  2  3  |
    +-----------------------------+

Answer: 3 (k->s, e->i, add g)
```

### Pattern 2: Longest Palindromic Subsequence

```python
def longest_palindrome_subsequence(s: str) -> int:
    """
    Find length of longest palindromic subsequence.

    Args:
        s: Input string

    Returns:
        Length of LPS

    Time: O(n^2)
    Space: O(n^2)
    """
    n = len(s)

    # dp[i][j] = LPS length of s[i:j+1]
    dp = [[0] * n for _ in range(n)]

    # Every single character is a palindrome
    for i in range(n):
        dp[i][i] = 1

    # Fill for lengths 2 to n
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1

            if s[i] == s[j]:
                dp[i][j] = dp[i+1][j-1] + 2
            else:
                dp[i][j] = max(dp[i+1][j], dp[i][j-1])

    return dp[0][n-1]
```

---

## Grid DP

### Pattern 1: Unique Paths

```python
def unique_paths(m: int, n: int) -> int:
    """
    Count unique paths from top-left to bottom-right.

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

### Visual: Unique Paths Grid

```
3x3 grid:

  +---+---+---+
  | 1 | 1 | 1 |
  +---+---+---+
  | 1 | 2 | 3 |
  +---+---+---+
  | 1 | 3 | 6 |
  +---+---+---+

Each cell = paths from above + paths from left
Answer: 6
```

### Pattern 2: Minimum Path Sum

```python
def min_path_sum(grid: list[list[int]]) -> int:
    """
    Find minimum sum path from top-left to bottom-right.

    Args:
        grid: 2D grid of integers

    Returns:
        Minimum path sum

    Time: O(m * n)
    Space: O(m * n)
    """
    m, n = len(grid), len(grid[0])
    dp = [[0] * n for _ in range(m)]

    dp[0][0] = grid[0][0]

    # First row
    for j in range(1, n):
        dp[0][j] = dp[0][j-1] + grid[0][j]

    # First column
    for i in range(1, m):
        dp[i][0] = dp[i-1][0] + grid[i][0]

    # Fill rest
    for i in range(1, m):
        for j in range(1, n):
            dp[i][j] = min(dp[i-1][j], dp[i][j-1]) + grid[i][j]

    return dp[m-1][n-1]
```

### Space-Optimized Grid DP

```python
def min_path_sum_optimized(grid: list[list[int]]) -> int:
    """Space-optimized minimum path sum - O(n) space."""
    m, n = len(grid), len(grid[0])
    dp = [0] * n

    dp[0] = grid[0][0]
    for j in range(1, n):
        dp[j] = dp[j-1] + grid[0][j]

    for i in range(1, m):
        dp[0] += grid[i][0]
        for j in range(1, n):
            dp[j] = min(dp[j], dp[j-1]) + grid[i][j]

    return dp[n-1]
```

---

## Interval DP

### Pattern: Matrix Chain Multiplication

```python
def matrix_chain_multiplication(dimensions: list[int]) -> int:
    """
    Find minimum scalar multiplications.

    Args:
        dimensions: Matrix dimensions [A0, A1, A2, ..., An]
                    Matrix i has dimensions dimensions[i-1] x dimensions[i]

    Returns:
        Minimum multiplications

    Time: O(n^3)
    Space: O(n^2)
    """
    n = len(dimensions) - 1  # Number of matrices

    # dp[i][j] = min cost to multiply matrices i to j
    dp = [[0] * n for _ in range(n)]

    # Fill for chain lengths 2 to n
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            dp[i][j] = float('inf')

            for k in range(i, j):
                cost = dp[i][k] + dp[k+1][j] + dimensions[i] * dimensions[k+1] * dimensions[j+1]
                dp[i][j] = min(dp[i][j], cost)

    return dp[0][n-1]
```

### Visual: Matrix Chain Table

```
Matrices: A1(10x30), A2(30x5), A3(5x60)
Dimensions: [10, 30, 5, 60]

Chain length 2:
  dp[0][1] = 10*30*5 = 1500  (A1*A2)
  dp[1][2] = 30*5*60 = 9000  (A2*A3)

Chain length 3:
  dp[0][2] = min(
      dp[0][0] + dp[1][2] + 10*5*60 = 0 + 9000 + 3000 = 12000,
      dp[0][1] + dp[2][2] + 10*30*60 = 1500 + 0 + 18000 = 19500
  ) = 12000

Answer: 12000 (multiply A2*A3 first, then A1*result)
```

---

## Tree DP

### Pattern: Binary Tree Maximum Path Sum

```python
class TreeNode:
    def __init__(self, val: int = 0, left: 'TreeNode | None' = None, right: 'TreeNode | None' = None):
        self.val = val
        self.left = left
        self.right = right


def max_path_sum(root: TreeNode | None) -> int:
    """
    Find maximum path sum in binary tree.

    Args:
        root: Root of binary tree

    Returns:
        Maximum path sum

    Time: O(n)
    Space: O(h) where h is height
    """
    max_sum = float('-inf')

    def dfs(node: TreeNode | None) -> int:
        nonlocal max_sum

        if not node:
            return 0

        # Get max path sum from children (ignore negative)
        left_gain = max(dfs(node.left), 0)
        right_gain = max(dfs(node.right), 0)

        # Path through current node
        current_path = node.val + left_gain + right_gain
        max_sum = max(max_sum, current_path)

        # Return max path extending from current node
        return node.val + max(left_gain, right_gain)

    dfs(root)
    return max_sum
```

### Visual: Tree DP

```
        -10
       /    \
      9     20
          /    \
         15     7

DFS traversal:
  Visit 15: gain=15, path=15
  Visit 7: gain=7, path=7
  Visit 20: gain=20+max(15,7)=35, path=20+15+7=42
  Visit 9: gain=9, path=9
  Visit -10: gain=-10+max(9,35)=25, path=-10+9+35=34

Maximum path sum: 42 (15 -> 20 -> 7)
```

---

## Summary: Pattern Selection Guide

| Problem Type | First Pattern to Try |
|--------------|---------------------|
| Maximum/Minimum value with constraints | Knapsack |
| Count ways to do something | Linear DP |
| Compare two sequences | LCS |
| Find longest increasing/decreasing | LIS |
| Navigate a grid | Grid DP |
| Parentheses/brackets | Interval DP |
| Tree problems | Tree DP |
| String transformations | Edit Distance |

---

## Next Steps

Practice these patterns in [Problems.md](./Problems.md).

---

*Total estimated time: 1 hour*
