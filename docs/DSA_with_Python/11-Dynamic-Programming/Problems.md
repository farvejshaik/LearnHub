# Dynamic Programming: Practice Problems

> Solve 11 problems from Easy to Hard to master dynamic programming.

**Phase:** 4 - Algorithms | **Time:** 1h

[Back to Index](../README.md) | [Previous](./DP-Patterns.md) | [Next](../12-Advanced-Topics/README.md)

---

## Table of Contents

1. [Easy Problems](#easy-problems)
   - [Climbing Stairs](#1-climbing-stairs)
   - [House Robber](#2-house-robber)
   - [Min Cost Climbing Stairs](#3-min-cost-climbing-stairs)
2. [Medium Problems](#medium-problems)
   - [Coin Change](#4-coin-change)
   - [Longest Increasing Subsequence](#5-longest-increasing-subsequence)
   - [Word Break](#6-word-break)
   - [Unique Paths](#7-unique-paths)
   - [Longest Common Subsequence](#8-longest-common-subsequence)
3. [Hard Problems](#hard-problems)
   - [Edit Distance](#9-edit-distance)
   - [Maximum Profit in Job Scheduling](#10-maximum-profit-in-job-scheduling)
   - [Stone Game](#11-stone-game)

---

## Easy Problems

### 1. Climbing Stairs

**Difficulty:** Easy | **LeetCode:** 74

> Count distinct ways to climb n stairs (1 or 2 steps at a time).

```python
def climb_stairs(n: int) -> int:
    """
    Count ways to climb n stairs.

    Args:
        n: Number of stairs

    Returns:
        Number of distinct ways

    Time: O(n)
    Space: O(1)
    """
    if n <= 1:
        return 1

    prev2, prev1 = 1, 1

    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev2 + prev1

    return prev1


# Test
print(climb_stairs(2))  # Output: 2
print(climb_stairs(3))  # Output: 3
```

**Pattern:** Linear DP (Fibonacci variant)

---

### 2. House Robber

**Difficulty:** Easy | **LeetCode:** 198

> Maximum money you can rob without robbing adjacent houses.

```python
def rob(nums: list[int]) -> int:
    """
    Maximum money without robbing adjacent houses.

    Args:
        nums: List of house values

    Returns:
        Maximum money

    Time: O(n)
    Space: O(1)
    """
    if not nums:
        return 0
    if len(nums) == 1:
        return nums[0]

    prev2, prev1 = 0, 0

    for num in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + num)

    return prev1


# Test
print(rob([1, 2, 3, 1]))  # Output: 4
print(rob([2, 7, 9, 3, 1]))  # Output: 12
```

**Pattern:** Linear DP

**Logic:**
```
dp[i] = max(dp[i-1], dp[i-2] + nums[i])

At each house, either:
- Skip it: take dp[i-1]
- Rob it: take dp[i-2] + current value
```

---

### 3. Min Cost Climbing Stairs

**Difficulty:** Easy | **LeetCode:** 746

> Minimum cost to reach the top of stairs.

```python
def min_cost_climbing_stairs(cost: list[int]) -> int:
    """
    Minimum cost to reach the top.

    Args:
        cost: Cost at each step

    Returns:
        Minimum cost

    Time: O(n)
    Space: O(1)
    """
    n = len(cost)
    if n <= 2:
        return min(cost)

    prev2, prev1 = cost[0], cost[1]

    for i in range(2, n):
        prev2, prev1 = prev1, min(prev1, prev2) + cost[i]

    return min(prev1, prev2)


# Test
print(min_cost_climbing_stairs([10, 15, 20]))  # Output: 15
print(min_cost_climbing_stairs([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]))  # Output: 6
```

**Pattern:** Linear DP

---

## Medium Problems

### 4. Coin Change

**Difficulty:** Medium | **LeetCode:** 322

> Minimum number of coins to make up an amount.

```python
def coin_change(coins: list[int], amount: int) -> int:
    """
    Find minimum coins to make amount.

    Args:
        coins: Available coin denominations
        amount: Target amount

    Returns:
        Minimum coins, or -1 if impossible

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


# Test
print(coin_change([1, 5, 10, 25], 30))  # Output: 2
print(coin_change([2], 3))  # Output: -1
```

**Pattern:** Knapsack (Unbounded)

---

### 5. Longest Increasing Subsequence

**Difficulty:** Medium | **LeetCode:** 300

> Find length of longest strictly increasing subsequence.

```python
from bisect import bisect_left

def length_of_lis(nums: list[int]) -> int:
    """
    Find length of LIS.

    Args:
        nums: List of numbers

    Returns:
        Length of LIS

    Time: O(n log n)
    Space: O(n)
    """
    tails = []

    for num in nums:
        pos = bisect_left(tails, num)

        if pos == len(tails):
            tails.append(num)
        else:
            tails[pos] = num

    return len(tails)


# Test
print(length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]))  # Output: 4
print(length_of_lis([0, 1, 0, 3, 2, 3]))  # Output: 4
```

**Pattern:** LIS with Binary Search

---

### 6. Word Break

**Difficulty:** Medium | **LeetCode:** 139

> Check if string can be segmented into dictionary words.

```python
def word_break(s: str, word_dict: list[str]) -> bool:
    """
    Check if s can be segmented into words.

    Args:
        s: Input string
        word_dict: List of dictionary words

    Returns:
        True if segmentation possible

    Time: O(n^2 * m) where m is max word length
    Space: O(n)
    """
    n = len(s)
    word_set = set(word_dict)
    dp = [False] * (n + 1)
    dp[0] = True

    for i in range(1, n + 1):
        for j in range(i):
            if dp[j] and s[j:i] in word_set:
                dp[i] = True
                break

    return dp[n]


# Test
print(word_break("leetcode", ["leet", "code"]))  # Output: True
print(word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]))  # Output: False
```

**Pattern:** String DP

---

### 7. Unique Paths

**Difficulty:** Medium | **LeetCode:** 62

> Count unique paths in a grid from top-left to bottom-right.

```python
def unique_paths(m: int, n: int) -> int:
    """
    Count unique paths in m x n grid.

    Args:
        m: Number of rows
        n: Number of columns

    Returns:
        Number of unique paths

    Time: O(m * n)
    Space: O(n)
    """
    dp = [1] * n

    for i in range(1, m):
        for j in range(1, n):
            dp[j] += dp[j - 1]

    return dp[n - 1]


# Test
print(unique_paths(3, 7))  # Output: 28
print(unique_paths(3, 2))  # Output: 3
```

**Pattern:** Grid DP

---

### 8. Longest Common Subsequence

**Difficulty:** Medium | **LeetCode:** 1143

> Find length of longest common subsequence of two strings.

```python
def longest_common_subsequence(text1: str, text2: str) -> int:
    """
    Find LCS length.

    Args:
        text1: First string
        text2: Second string

    Returns:
        Length of LCS

    Time: O(m * n)
    Space: O(m * n)
    """
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i-1] == text2[j-1]:
                dp[i][j] = dp[i-1][j-1] + 1
            else:
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])

    return dp[m][n]


# Test
print(longest_common_subsequence("abcde", "ace"))  # Output: 3
print(longest_common_subsequence("abc", "abc"))  # Output: 3
```

**Pattern:** String DP (LCS)

---

## Hard Problems

### 9. Edit Distance

**Difficulty:** Hard | **LeetCode:** 72

> Minimum operations to convert one string to another.

```python
def min_distance(word1: str, word2: str) -> int:
    """
    Find minimum edit distance.

    Args:
        word1: Source string
        word2: Target string

    Returns:
        Minimum operations

    Time: O(m * n)
    Space: O(m * n)
    """
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    # Base cases
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j

    # Fill table
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i-1] == word2[j-1]:
                dp[i][j] = dp[i-1][j-1]
            else:
                dp[i][j] = 1 + min(
                    dp[i-1][j],    # Delete
                    dp[i][j-1],    # Insert
                    dp[i-1][j-1]   # Replace
                )

    return dp[m][n]


# Test
print(min_distance("horse", "ros"))  # Output: 3
print(min_distance("intention", "execution"))  # Output: 5
```

**Pattern:** String DP (Edit Distance)

---

### 10. Maximum Profit in Job Scheduling

**Difficulty:** Hard | **LeetCode:** 1235

> Maximum profit from non-overlapping jobs.

```python
import bisect

def job_scheduling(
    startTime: list[int], 
    endTime: list[int], 
    profit: list[int]
) -> int:
    """
    Find maximum profit from non-overlapping jobs.

    Args:
        startTime: Job start times
        endTime: Job end times
        profit: Job profits

    Returns:
        Maximum profit

    Time: O(n log n)
    Space: O(n)
    """
    n = len(startTime)
    jobs = sorted(zip(endTime, startTime, profit))

    dp = [0] * (n + 1)

    for i in range(1, n + 1):
        # Find latest non-overlapping job
        end, start, p = jobs[i-1]
        idx = bisect.bisect_right(jobs, (start, float('inf'), float('inf')))
        dp[i] = max(dp[i-1], dp[idx] + p)

    return dp[n]


# Test
print(job_scheduling([1, 2, 3, 3], [3, 4, 5, 6], [50, 10, 40, 70]))  # Output: 120
print(job_scheduling([1, 2, 3, 4, 6], [3, 5, 10, 6, 9], [20, 20, 100, 70, 60]))  # Output: 150
```

**Pattern:** Interval DP

---

### 11. Stone Game

**Difficulty:** Hard | **LeetCode:** 1510

> Determine if the first player can win in a two-player stone game.

```python
def stone_game(piles: list[int]) -> bool:
    """
    Check if first player can win.

    Args:
        piles: List of stone piles

    Returns:
        True if first player wins

    Time: O(n^2)
    Space: O(n)
    """
    n = len(piles)
    dp = [0] * n

    for i in range(n - 1, -1, -1):
        dp[i] = piles[i]
        for j in range(i + 1, n):
            dp[j] = max(
                piles[i] - dp[j],
                piles[j] - dp[j-1]
            )

    return dp[n-1] > 0


# Test
print(stone_game([5, 3, 4, 5]))  # Output: True
print(stone_game([3, 7, 2, 3]))  # Output: True
```

**Pattern:** Interval DP / Game Theory

---

## Problem Summary

| # | Problem | Difficulty | Time | Space | Pattern |
|---|---------|------------|------|-------|---------|
| 1 | Climbing Stairs | Easy | O(n) | O(1) | Linear DP |
| 2 | House Robber | Easy | O(n) | O(1) | Linear DP |
| 3 | Min Cost Climbing | Easy | O(n) | O(1) | Linear DP |
| 4 | Coin Change | Medium | O(n*c) | O(n) | Knapsack |
| 5 | LIS | Medium | O(n log n) | O(n) | LIS + BS |
| 6 | Word Break | Medium | O(n^2) | O(n) | String DP |
| 7 | Unique Paths | Medium | O(m*n) | O(n) | Grid DP |
| 8 | LCS | Medium | O(m*n) | O(m*n) | String DP |
| 9 | Edit Distance | Hard | O(m*n) | O(m*n) | String DP |
| 10 | Job Scheduling | Hard | O(n log n) | O(n) | Interval DP |
| 11 | Stone Game | Hard | O(n^2) | O(n) | Game Theory |

---

## DP Problem Checklist

Before solving, ask:

1. [ ] What is the state? What does dp[i] represent?
2. [ ] What are the base cases?
3. [ ] What is the recurrence relation?
4. [ ] What is the computation order?
5. [ ] Can I optimize space?
6. [ ] What pattern does this problem match?

---

## Summary

| Pattern | Key Problems | Template |
|---------|--------------|----------|
| **Linear DP** | Climbing Stairs, House Robber | dp[i] = dp[i-1] + dp[i-2] |
| **Knapsack** | Coin Change, Subset Sum | dp[i][w] = max(take, skip) |
| **String DP** | LCS, Edit Distance | dp[i][j] based on match |
| **Grid DP** | Unique Paths, Min Path Sum | dp[i][j] from above/left |
| **Interval DP** | Matrix Chain, Job Scheduling | dp[i][j] for range |

---

## Next Steps

Congratulations on completing the DP module! Continue to [12-Advanced-Topics](../12-Advanced-Topics/README.md) for more algorithms.

---

*Total estimated time: 1 hour*
