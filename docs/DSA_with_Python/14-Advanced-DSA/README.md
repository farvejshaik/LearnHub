# 14 - Advanced DSA

> Master advanced data structures: Trie, Segment Tree, Fenwick Tree, and Disjoint Set.

**Phase:** 5 - Advanced DSA | **Time:** 5h

[Back to Index](../README.md) | [Previous](../13-Bit-Manipulation/Problems.md) | [Next](./Trie.md)

---

## Overview

Advanced data structures solve problems that basic structures handle inefficiently. Trie enables fast prefix operations, Segment Tree and Fenwick Tree handle range queries, and Disjoint Set manages dynamic connectivity.

## When to Use Each Structure

```
Problem Type                    → Structure
─────────────────────────────────────────────
Prefix search / autocomplete   → Trie
Range sum / range min / max    → Segment Tree
Point update + prefix sum      → Fenwick Tree
Dynamic connectivity / union   → Disjoint Set
Kruskal's MST                  → Disjoint Set
Offline range queries          → Fenwick Tree
```

## Module Structure

```
14-Advanced-DSA/
├── README.md          ← You are here
├── Trie.md            ← Prefix trees, autocomplete, word search
├── Segment-Tree.md    ← Range queries, point updates, lazy propagation
├── Fenwick-Tree.md    ← Binary Indexed Tree, efficient prefix sums
├── Disjoint-Set.md    ← Union-Find, path compression, Kruskal's MST
└── Problems.md        ← 8 practice problems (Easy → Hard)
```

## Learning Path

| Step | File | Topics | Time |
|------|------|--------|------|
| 1 | Trie.md | TrieNode, insert, search, prefix matching, autocomplete | 1h |
| 2 | Segment-Tree.md | Build, query, update, lazy propagation | 1.5h |
| 3 | Fenwick-Tree.md | BIT, binary indexing, point update + prefix sum | 1h |
| 4 | Disjoint-Set.md | Union by rank, path compression, Kruskal's | 1h |
| 5 | Problems.md | 8 practice problems from Easy to Hard | 1h |

## Quick Comparison

| Structure | Build | Update | Query | Space |
|-----------|-------|--------|-------|-------|
| Trie | O(m) | O(m) | O(m) | O(ALPHABET × N × M) |
| Segment Tree | O(n) | O(log n) | O(log n) | O(4n) |
| Fenwick Tree | O(n log n) | O(log n) | O(log n) | O(n) |
| Disjoint Set | O(n) | O(α(n)) | O(α(n)) | O(n) |

> `m` = key length, `n` = array size, `α` = inverse Ackermann (nearly constant)

## Prerequisites

- Arrays and lists
- Recursion and tree traversal
- Binary search
- Basic graph algorithms (BFS, DFS)

## Related Topics

- **Trees (Phase 3)** → Binary trees, BST, Heaps
- **Graphs (Phase 3)** → BFS, DFS, MST
- **Dynamic Programming (Phase 4)** → Overlapping subproblems
- **Greedy (Phase 4)** → Kruskal's algorithm uses Disjoint Set

## Real-World Applications

| Structure | Applications |
|-----------|-------------|
| **Trie** | Autocomplete, spell check, IP routing, dictionary |
| **Segment Tree** | Database range queries, computational geometry |
| **Fenwick Tree** | Statistics, order statistics, 2D range sums |
| **Disjoint Set** | Network connectivity, social networks, image processing |

---

## Study Tips

1. **Draw the tree** — Visualize each structure before coding
2. **Trace operations** — Walk through insert/query/update step by step
3. **Compare trade-offs** — Know when Fenwick beats Segment Tree
4. **Practice problems** — Apply each structure to real problems

## Next Steps

Start with [Trie.md](./Trie.md) to learn prefix trees and their applications.

---

*Total estimated time: 5 hours*
