# 11 - Dynamic Programming

> Master DP: optimal substructure, overlapping subproblems, and efficient computation.

**Phase:** 4 - Algorithms | **Time:** 5h

[Back to Index](../README.md) | [Previous](../10-Greedy/Problems.md) | [Next](./Fundamentals.md)

---

## Overview

Dynamic Programming is a powerful algorithmic technique for solving complex problems by breaking them down into simpler subproblems and storing the results to avoid redundant computation.

## Core Principles

```
DP = Optimal Substructure + Overlapping Subproblems

Optimal Substructure:
  Solution to problem contains solutions to subproblems

Overlapping Subproblems:
  Same subproblems are solved repeatedly
  Store solutions to avoid recomputation
```

## Module Structure

```
11-Dynamic-Programming/
├── README.md          ← You are here
├── Fundamentals.md    ← DP concepts, recursion to DP
├── Memoization.md     ← Top-down approach with caching
├── Tabulation.md      ← Bottom-up approach with tables
├── DP-Patterns.md     ← Common DP patterns and templates
└── Problems.md        ← 11 practice problems (Easy → Hard)
```

## Learning Path

| Step | File | Topics | Time |
|------|------|--------|------|
| 1 | Fundamentals.md | What is DP, optimal substructure, recursion trees | 1h |
| 2 | Memoization.md | @lru_cache, custom memoization, top-down | 45m |
| 3 | Tabulation.md | Bottom-up, table filling, space optimization | 1h |
| 4 | DP-Patterns.md | Knapsack, LCS, LIS, string/grid/tree DP | 1h |
| 5 | Problems.md | 11 practice problems from Easy to Hard | 1h |

## Quick Reference: DP vs Recursion

| Approach | Time | Space | Risk |
|----------|------|-------|------|
| Plain Recursion | O(2ⁿ) | O(n) stack | Exponential |
| Memoization | O(n) | O(n) | Stack overflow |
| Tabulation | O(n) | O(n) | No stack risk |

## Common DP Patterns

| Pattern | Example Problems |
|---------|-----------------|
| **Linear DP** | Climbing Stairs, House Robber |
| **Knapsack** | 0/1 Knapsack, Coin Change |
| **String DP** | Longest Common Subsequence |
| **Grid DP** | Unique Paths, Min Path Sum |
| **Interval DP** | Matrix Chain Multiplication |
| **Tree DP** | Binary Tree Maximum Path Sum |

## Prerequisites

- Recursion and function calls
- Basic array/string manipulation
- Understanding of time/space complexity

## Related Topics

- **Greedy Algorithms** → When subproblems don't overlap
- **Divide and Conquer** → When subproblems are independent
- **Graph Algorithms** → Shortest paths (Dijkstra's, Bellman-Ford)

---

## Study Tips

1. **Draw the recursion tree** — See the overlapping subproblems
2. **Start with recursion** — Then optimize with memoization
3. **Practice pattern recognition** — Many problems share patterns
4. **Space optimization** — Often reduces space from O(n) to O(1)

## Next Steps

Ready to dive deeper? Start with [Fundamentals.md](./Fundamentals.md) for the foundations.

---

*Total estimated time: 5 hours*
