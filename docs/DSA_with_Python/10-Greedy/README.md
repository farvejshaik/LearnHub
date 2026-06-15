# 10 - Greedy Algorithms

> Master greedy strategies: make locally optimal choices for globally optimal solutions.

**Phase:** 4 - Algorithms | **Time:** 3h

[Back to Index](../README.md) | [Previous](../09-Sorting/README.md) | [Next](./Theory.md)

---

## Overview

Greedy algorithms build solutions piece by piece, always choosing the next piece that offers the most immediate benefit. They're simple, intuitive, and efficient when they work.

## Core Principle

```
At each step:
  1. Make a locally optimal choice
  2. Never reconsider that choice
  3. Hope the local optimum leads to global optimum
```

## When Greedy Works

| Property | Description |
|----------|-------------|
| **Greedy Choice Property** | A global optimum can be arrived at by selecting a local optimum |
| **Optimal Substructure** | An optimal solution contains optimal solutions to subproblems |

## Module Structure

```
10-Greedy/
├── README.md      ← You are here
├── Theory.md      ← Concepts, proofs, classic problems
└── Problems.md    ← 9 practice problems (Easy → Hard)
```

## Learning Path

| Step | File | Topics |
|------|------|--------|
| 1 | Theory.md | Greedy choice property, optimal substructure, proofs, classic problems |
| 2 | Problems.md | Activity selection, Huffman coding, interval scheduling, more |

## Quick Reference

```python
# Greedy template
def greedy_algorithm(items):
    candidates = sort_by_criteria(items)
    result = []
    for item in candidates:
        if is_feasible(item, result):
            result.append(item)
    return result
```

## Common Greedy Patterns

| Pattern | Example Problems |
|---------|-----------------|
| **Sorting by priority** | Activity Selection, Job Scheduling |
| **Interval merging** | Merge Intervals, Non-overlapping Intervals |
| **Resource allocation** | Fractional Knapsack, Minimum Platforms |
| **Path optimization** | Huffman Coding, Optimal Merge Pattern |

## Prerequisites

- Basic sorting algorithms
- Understanding of time/space complexity
- Familiarity with Python data structures

## Related Topics

- **Dynamic Programming** → When greedy fails (overlapping subproblems)
- **Divide and Conquer** → When problems split into independent subproblems
- **Backtracking** → When you need to explore all possibilities

---

## Study Tips

1. **Identify the greedy choice** — What looks most promising right now?
2. **Prove correctness** — Exchange argument or induction
3. **Know the counterexamples** — When does greedy fail?
4. **Compare with DP** — Same problems, different approaches

## Next Steps

Ready to dive deeper? Start with [Theory.md](./Theory.md) for the foundations.

---

*Total estimated time: 3 hours*
