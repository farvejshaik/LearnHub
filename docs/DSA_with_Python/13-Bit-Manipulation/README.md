# 13 - Bit Manipulation

> Master the art of working with individual bits for efficient algorithms.

**Phase:** 4/5 - Algorithms/Advanced | **Time:** 3h

[Back to Index](../README.md) | [Previous](../12-Backtracking/Problems.md) | [Next](./Basics.md)

---

## Overview

Bit manipulation involves performing operations directly on binary representations of numbers, enabling efficient solutions for many problems.

## Core Idea

```
Bit Manipulation = Binary Operations on Integers

Why use it?
├── Speed: Bit operations are O(1) hardware instructions
├── Memory: Pack multiple boolean flags into one integer
├── Cleverness: Solve problems in O(n) or O(1) time
└── Interview favorites: Common pattern in coding interviews
```

## Key Operations

| Operation | Symbol | Example | Result |
|-----------|--------|---------|--------|
| AND | `&` | `5 & 3` | `1` |
| OR | &#124; | `5 &#124; 3` | `7` |
| XOR | `^` | `5 ^ 3` | `6` |
| NOT | `~` | `~5` | `-6` |
| Left Shift | `<<` | `5 << 2` | `20` |
| Right Shift | `>>` | `5 >> 1` | `2` |

## Module Structure

```
13-Bit-Manipulation/
├── README.md     ← You are here
├── Basics.md     ← Binary numbers, bitwise ops, masks, tricks
└── Problems.md   ← 8 practice problems (Easy → Hard)
```

## Learning Path

| Step | File | Topics | Time |
|------|------|--------|------|
| 1 | Basics.md | Binary, AND/OR/XOR, shifts, masks, tricks | 1h |
| 2 | Problems.md | 8 problems from single number to reverse bits | 2h |

## Common Bit Tricks

| Trick | Operation | Use Case |
|-------|-----------|----------|
| Check if odd | `n & 1` | Parity check |
| Divide by 2 | `n >> 1` | Fast division |
| Multiply by 2 | `n << 1` | Fast multiplication |
| Check bit set | `n & (1 << k)` | Flag checking |
| Set bit k | `n &#124; (1 << k)` | Enable flag |
| Clear bit k | `n & ~(1 << k)` | Disable flag |
| Toggle bit k | `n ^ (1 << k)` | Toggle flag |
| Isolate lowest 1 | `n & (-n)` | Lowest set bit |

## When to Use

| Problem Type | Bit Approach |
|--------------|--------------|
| **Single number** | XOR all elements |
| **Power of 2** | Check `n & (n-1) == 0` |
| **Count 1s** | Brian Kernighan's algorithm |
| **Bit masks for sets** | Subset enumeration |
| **Flags/options** | Pack booleans in int |

## Prerequisites

- Basic math and number systems
- Understanding of binary representation
- Loops and conditionals

## Related Topics

- **Backtracking** → Bit masks for subset enumeration
- **Dynamic Programming** → Bitmask DP
- **Greedy** → Bit manipulation optimizations

---

## Study Tips

1. **Practice in binary** — Write numbers in binary before coding
2. **Draw bit positions** — Visualize operations on paper
3. **Learn the tricks** — Common patterns appear in many problems
4. **Use Python's bin()** — Debug by printing binary representations

## Next Steps

Start with [Basics.md](./Basics.md) for foundational concepts.

---

*Total estimated time: 3 hours*
