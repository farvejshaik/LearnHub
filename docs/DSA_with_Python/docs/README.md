# DSA with Python — Documentation Index

> A structured, pattern-driven repository of **300 curated problems** across Data Structures and Algorithms, organized by topic, pattern, and difficulty.

---

## Learning Path

Follow this recommended progression through the repository:

```
┌─────────────────────────────────────────────────────────────────────┐
│                        LEARNING PATH                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  PHASE 1: FOUNDATIONS (Beginner)                                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │  Arrays  │→ │ Strings  │→ │ Recursion│→ │  Stack   │           │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘           │
│       │                                                      │      │
│       ▼                                                      ▼      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │   Queue  │→ │ Hashing  │→ │Link Lists│→ │  Trees   │           │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘           │
│                                    │                                │
│  PHASE 2: INTERMEDIATE              ▼                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │ DP Intro │→ │  Greedy  │→ │Backtrack │→ │ Bit Ops  │           │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘           │
│       │                                                      │      │
│       ▼                                                      ▼      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                       │
│  │  Graphs  │→ │ Advanced │→ │Patterns  │                       │
│  │  Travers │  │   DSA    │  │ Reference│                       │
│  └──────────┘  └──────────┘  └──────────┘                       │
│                                                                     │
│  PHASE 3: MASTERY (Advanced)                                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │Advanced  │→ │ Advanced │→ │ Advanced │→ │  Mixed   │           │
│  │  Graphs  │  │   DP     │  │ Trees    │  │ Problems │           │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘           │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Table of Contents

### Documentation Files

| File | Description |
|------|-------------|
| [`README.md`](./README.md) | This file — documentation index and navigation |
| [`DSA-Patterns.md`](./DSA-Patterns.md) | Complete reference for 12 core DSA patterns |
| [`Practice-Tracker.md`](./Practice-Tracker.md) | 300 problems tracker with checkboxes |

### Source Code — Arrays

| File | Topics |
|------|--------|
| [`arrays/basics.py`](../arrays/basics.py) | Array declarations, traversal, operations |
| [`arrays/two_pointer.py`](../arrays/two_pointer.py) | Two pointers technique |
| [`arrays/sliding_window.py`](../arrays/sliding_window.py) | Sliding window technique |
| [`arrays/prefix_sum.py`](../arrays/prefix_sum.py) | Prefix sum and range queries |
| [`arrays/sorting.py`](../arrays/sorting.py) | Common array sorting patterns |
| [`arrays/kadane.py`](../arrays/kadane.py) | Kadane's algorithm — max subarray sum |

### Source Code — Strings

| File | Topics |
|------|--------|
| [`strings/basics.py`](../strings/basics.py) | String manipulation fundamentals |
| [`strings/two_pointer.py`](../strings/two_pointer.py) | Two pointers on strings |
| [`strings/pattern_search.py`](../strings/pattern_search.py) | KMP, Rabin-Karp, Z-algorithm |
| [`strings/anagram.py`](../strings/anagram.py) | Anagram grouping and detection |
| [`strings/palindrome.py`](../strings/palindrome.py) | Palindrome checking and construction |

### Source Code — Linked Lists

| File | Topics |
|------|--------|
| [`linked_list/singly.py`](../linked_list/singly.py) | Singly linked list operations |
| [`linked_list/doubly.py`](../linked_list/doubly.py) | Doubly linked list operations |
| [`linked_list/fast_slow.py`](../linked_list/fast_slow.py) | Fast & slow pointer technique |
| [`linked_list/reversal.py`](../linked_list/reversal.py) | Linked list reversal patterns |
| [`linked_list/merge.py`](../linked_list/merge.py) | Merging sorted linked lists |

### Source Code — Stacks & Queues

| File | Topics |
|------|--------|
| [`stack/basics.py`](../stack/basics.py) | Stack implementation and operations |
| [`stack/monotonic.py`](../stack/monotonic.py) | Monotonic stack patterns |
| [`stack/next_greater.py`](../stack/next_greater.py) | Next greater/smaller element |
| [`queue/basics.py`](../queue/basics.py) | Queue and deque operations |
| [`queue/sliding_window_max.py`](../queue/sliding_window_max.py) | Sliding window maximum with deque |

### Source Code — Trees

| File | Topics |
|------|--------|
| [`tree/binary_tree.py`](../tree/binary_tree.py) | Binary tree traversal and operations |
| [`tree/bst.py`](../tree/bst.py) | Binary search tree operations |
| [`tree/bfs_dfs.py`](../tree/bfs_dfs.py) | BFS and DFS on trees |
| [`tree/construct.py`](../tree/construct.py) | Tree construction from traversals |
| [`tree/path_sum.py`](../tree/path_sum.py) | Path sum and root-to-leaf problems |
| [`tree/lca.py`](../tree/lca.py) | Lowest common ancestor |
| [`tree/serialize.py`](../tree/serialize.py) | Serialize and deserialize tree |

### Source Code — Graphs

| File | Topics |
|------|--------|
| [`graph/adjacency_list.py`](../graph/adjacency_list.py) | Graph representation |
| [`graph/bfs.py`](../graph/bfs.py) | Breadth-first search |
| [`graph/dfs.py`](../graph/dfs.py) | Depth-first search |
| [`graph/topological_sort.py`](../graph/topological_sort.py) | Topological sorting (Kahn's, DFS) |
| [`graph/dijkstra.py`](../graph/dijkstra.py) | Dijkstra's shortest path |
| [`graph/union_find.py`](../graph/union_find.py) | Union-Find / Disjoint Set |
| [`graph/cycle_detection.py`](../graph/cycle_detection.py) | Cycle detection (directed/undirected) |
| [`graph/bipartite.py`](../graph/bipartite.py) | Bipartite graph checking |

### Source Code — Dynamic Programming

| File | Topics |
|------|--------|
| [`dp/memoization.py`](../dp/memoization.py) | Top-down DP fundamentals |
| [`dp/tabulation.py`](../dp/tabulation.py) | Bottom-up DP fundamentals |
| [`dp/knapsack.py`](../dp/knapsack.py) | 0/1 Knapsack and variants |
| [`dp/lcs.py`](../dp/lcs.py) | Longest Common Subsequence |
| [`dp/lis.py`](../dp/lis.py) | Longest Increasing Subsequence |
| [`dp/grid.py`](../dp/grid.py) | Grid-based DP problems |
| [`dp/subsequence.py`](../dp/subsequence.py) | Subsequence counting and optimization |
| [`dp/interval.py`](../dp/interval.py) | Interval DP problems |
| [`dp/dp_trees.py`](../dp/dp_trees.py) | DP on trees |

### Source Code — Backtracking

| File | Topics |
|------|--------|
| [`backtracking/subsets.py`](../backtracking/subsets.py) | Subset generation |
| [`backtracking/permutations.py`](../backtracking/permutations.py) | Permutation generation |
| [`backtracking/combination_sum.py`](../backtracking/combination_sum.py) | Combination sum problems |
| [`backtracking/n_queens.py`](../backtracking/n_queens.py) | N-Queens problem |
| [`backtracking/sudoku.py`](../backtracking/sudoku.py) | Sudoku solver |

### Source Code — Other Topics

| File | Topics |
|------|--------|
| [`bit_manipulation/basics.py`](../bit_manipulation/basics.py) | Bit operations and tricks |
| [`bit_manipulation/subsets.py`](../bit_manipulation/subsets.py) | Bit masking for subsets |
| [`greedy/basics.py`](../greedy/basics.py) | Greedy algorithm patterns |
| [`greedy/activity_selection.py`](../greedy/activity_selection.py) | Activity selection problem |
| [`sorting/bubble.py`](../sorting/bubble.py) | Bubble sort |
| [`sorting/merge.py`](../sorting/merge.py) | Merge sort |
| [`sorting/quick.py`](../sorting/quick.py) | Quick sort |
| [`sorting/heap.py`](../sorting/heap.py) | Heap sort |
| [`heap/basics.py`](../heap/basics.py) | Heap / priority queue operations |

---

## Quick Navigation by Topic

| Topic | Beginner | Intermediate | Advanced | Total |
|-------|----------|--------------|----------|-------|
| [Arrays](#arrays) | 15 | 15 | — | 30 |
| [Strings](#strings) | 15 | 10 | — | 25 |
| [Recursion](#recursion) | 10 | — | — | 10 |
| [Linked Lists](#linked-lists) | 10 | — | — | 10 |
| [Stack & Queue](#stack--queue) | 10 | — | — | 10 |
| [Hashing](#hashing) | 10 | — | — | 10 |
| [Trees](#trees) | 15 | 15 | 10 | 40 |
| [Graphs](#graphs) | 5 | 15 | 15 | 35 |
| [Dynamic Programming](#dynamic-programming) | 5 | 15 | 20 | 40 |
| [Greedy](#greedy) | — | 10 | — | 10 |
| [Backtracking](#backtracking) | — | 10 | 10 | 20 |
| [Bit Manipulation](#bit-manipulation) | — | 10 | — | 10 |
| [Advanced DSA](#advanced-dsa) | — | — | 15 | 15 |
| [Mixed / Interview](#mixed) | — | — | 30 | 30 |
| **Total** | **80** | **85** | **100** | **300** |

---

## Quick Navigation by Difficulty

### Beginner (80 problems)

| Topic | Count | Focus |
|-------|-------|-------|
| Arrays | 15 | Traversal, insertion, deletion, rotation, subarrays |
| Strings | 15 | Reversal, palindrome, anagram, substring |
| Recursion | 10 | Factorial, fibonacci, power, string permutation |
| Linked Lists | 10 | Traversal, reversal, cycle detection, merge |
| Stack & Queue | 10 | Push/pop, valid parentheses, min stack |
| Hashing | 10 | Frequency count, two sum, subarray sum |
| Trees | 15 | Traversal, height, mirror, balanced check |
| Graphs | 5 | BFS, DFS basics, connected components |
| Dynamic Programming | 5 | Fibonacci, climbing stairs, house robber |

### Intermediate (85 problems)

| Topic | Count | Focus |
|-------|-------|-------|
| Arrays | 15 | Two pointers, sliding window, merge intervals |
| Strings | 10 | Substring search, string DP, encoding |
| Trees | 15 | Construction, LCA, view problems, path sum |
| Graphs | 15 | Topological sort, shortest path, union-find |
| Dynamic Programming | 15 | Knapsack, LCS, LIS, grid DP |
| Greedy | 10 | Activity selection, interval scheduling |
| Backtracking | 10 | Subsets, permutations, combinations |
| Bit Manipulation | 10 | XOR tricks, masking, bit DP |

### Advanced (100 problems)

| Topic | Count | Focus |
|-------|-------|-------|
| Graphs | 15 | Advanced shortest path, network flow, SCC |
| Dynamic Programming | 20 | Interval DP, bitmask DP, DP on trees |
| Trees | 10 | Segment trees, advanced BST, tries |
| Backtracking | 10 | Constraint satisfaction, optimization |
| Advanced DSA | 15 | Trie, segment tree, Fenwick tree, suffix array |
| Mixed | 30 | Multi-topic problems, hard interview questions |

---

## Pattern Quick Reference

See [`DSA-Patterns.md`](./DSA-Patterns.md) for complete pattern documentation.

| # | Pattern | When to Use | Time Complexity |
|---|---------|-------------|-----------------|
| 1 | Two Pointers | Sorted arrays, pair problems | O(n) |
| 2 | Sliding Window | Subarray/substring problems | O(n) |
| 3 | Prefix Sum | Range sum queries | O(n) |
| 4 | Binary Search | Sorted search space | O(log n) |
| 5 | Fast & Slow Pointer | Cycle detection, middle of list | O(n) |
| 6 | Merge Intervals | Overlapping intervals | O(n log n) |
| 7 | Heap Pattern | Top-K, median streaming | O(n log k) |
| 8 | Graph Traversal | BFS/DFS problems | O(V + E) |
| 9 | DP Patterns | Optimal substructure | O(n²) or O(n·m) |
| 10 | Backtracking | Combinatorial search | O(2ⁿ) |
| 11 | Monotonic Stack | Next greater/smaller element | O(n) |
| 12 | Greedy Pattern | Locally optimal choices | O(n log n) |

---

## Repository Structure

```
DSA_with_Python/
├── docs/
│   ├── README.md                  ← You are here
│   ├── DSA-Patterns.md            ← 12 pattern reference
│   └── Practice-Tracker.md        ← 300 problem tracker
├── arrays/
├── strings/
├── linked_list/
├── stack/
├── queue/
├── tree/
├── graph/
├── dp/
├── backtracking/
├── bit_manipulation/
├── greedy/
├── sorting/
├── heap/
└── advanced_dsa/
```

---

## How to Use This Repository

1. **Start with the Learning Path** — Follow the phases in order if you're new to DSA.
2. **Read the Pattern Reference** — Before tackling problems, understand the core patterns in [`DSA-Patterns.md`](./DSA-Patterns.md).
3. **Track Your Progress** — Use [`Practice-Tracker.md`](./Practice-Tracker.md) to check off problems as you solve them.
4. **Study Source Code** — Each topic folder contains Python implementations with explanations.
5. **Repeat** — Spaced repetition is key. Revisit solved problems after 1 week, 1 month.

---

## Contributing

To add a new problem or pattern:
1. Add the Python solution in the appropriate topic folder.
2. Update `Practice-Tracker.md` with the new problem entry.
3. If introducing a new pattern, add it to `DSA-Patterns.md`.
