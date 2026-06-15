# 12 - Backtracking

> Explore all possibilities systematically: try, undo, and try the next option.

**Phase:** 4/5 - Algorithms/Advanced | **Time:** 4h

[Back to Index](../README.md) | [Previous](../11-Dynamic-Programming/Problems.md) | [Next](./Theory.md)

---

## Overview

Backtracking is a systematic method for exploring all possible solutions by building candidates incrementally and abandoning a candidate as soon as it's determined to be invalid.

## Core Idea

```
Backtracking = DFS + Pruning

Build a solution step by step
├── At each step, try all valid choices
├── If choice leads to dead end → UNDO (backtrack)
└── If choice is valid → CONTINUE to next step
```

## When to Use

| Problem Type | Example |
|--------------|---------|
| **Find all solutions** | All permutations of array |
| **Find one solution** | N-Queens, Sudoku Solver |
| **Count solutions** | Number of ways to fill board |
| **Find optimal** | Best arrangement of elements |

## Module Structure

```
12-Backtracking/
├── README.md       ← You are here
├── Theory.md       ← Backtracking concepts, recursion trees, ASCII diagrams
└── Problems.md     ← 8 practice problems (Easy → Hard)
```

## Learning Path

| Step | File | Topics | Time |
|------|------|--------|------|
| 1 | Theory.md | Decision space, explore/choose/unchoose, templates | 1.5h |
| 2 | Problems.md | 8 problems from subsets to N-Queens | 2.5h |

## Backtracking vs Recursion vs Brute Force

| Approach | Time | Space | Pruning |
|----------|------|-------|---------|
| Brute Force | O(n^n) | O(n) | None |
| Recursion | O(2^n) | O(n) | None |
| Backtracking | O(2^n) best | O(n) | Yes |

## Key Patterns

| Pattern | Description | Problems |
|---------|-------------|----------|
| **Subsets** | Include or exclude each element | Subsets, Power Set |
| **Permutations** | Arrange all elements | Permutations, Anagrams |
| **Combinations** | Choose k from n | Combinations, Sum |
| **Grid Explorer** | Move in all directions | Word Search, Rat in Maze |
| **Constraint Satisfaction** | Fill with constraints | N-Queens, Sudoku |

## Template

```python
def backtrack(path, choices):
    if base_case:
        result.append(path[:])
        return
    
    for choice in choices:
        if not valid(choice):
            continue
        path.append(choice)      # CHOOSE
        backtrack(path, remaining) # EXPLORE
        path.pop()               # UNCHOOSE (backtrack)
```

## Prerequisites

- Recursion (Chapter 3)
- Arrays and Strings
- Time/space complexity

## Related Topics

- **Dynamic Programming** → When subproblems overlap
- **Greedy** → When local optimum = global optimum
- **DFS/BFS** → Graph traversal (Chapter 9)

---

## Study Tips

1. **Draw the recursion tree** — See all branches and pruning
2. **Master the template** — Choose/Explore/Unchoose pattern
3. **Think about pruning** — How to skip invalid branches early
4. **Practice visualization** — ASCII diagrams help understand flow

## Next Steps

Ready? Start with [Theory.md](./Theory.md) for backtracking foundations.

---

*Total estimated time: 4 hours*
