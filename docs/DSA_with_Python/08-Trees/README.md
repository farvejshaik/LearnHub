# Trees

> A comprehensive guide to tree data structures in Python — from basics to self-balancing trees and heaps.

**Phase:** 3 - Trees & Graphs | **Time:** 12h

[Back to Index](../README.md) | [Next: Binary Tree](./Binary-Tree.md)

---

## Overview

Trees are hierarchical data structures consisting of nodes connected by edges. They are fundamental to computer science and form the basis for many advanced structures including heaps, BSTs, tries, and more.

This module covers everything from basic binary trees to self-balancing AVL trees and binary heaps.

---

## Prerequisites

| Topic | Status |
|---|---|
| Arrays & Linked Lists | ✅ Complete |
| Stacks & Queues | ✅ Complete |
| Recursion basics | ✅ Complete |
| Big-O notation | ✅ Complete |

---

## Files in This Module

| # | File | Topics | Time |
|---|---|---|---|
| 1 | [Binary Tree](./Binary-Tree.md) | Structure, terminology, properties, types | 2h |
| 2 | [Binary Search Tree](./BST.md) | BST operations, insert/delete/search | 2h |
| 3 | [Tree Traversals](./Traversals.md) | Inorder, Preorder, Postorder, Level-order, Morris | 2h |
| 4 | [AVL Tree](./AVL.md) | Self-balancing, rotations, implementation | 2h |
| 5 | [Heap](./Heap.md) | Min/max heap, heapify, priority queue | 2h |
| 6 | [Problems](./Problems.md) | 9 curated problems (Easy → Hard) | 2h |

---

## Key Concepts Map

```
Trees
├── Binary Tree
│   ├── Properties & Theorems
│   ├── Complete / Perfect / Full
│   └── Construction
├── Binary Search Tree
│   ├── Insert / Search / Delete
│   ├── Inorder Successor
│   └── Validation
├── Traversals
│   ├── DFS: Inorder, Preorder, Postorder
│   ├── BFS: Level-order
│   └── Morris Traversal
├── AVL Tree
│   ├── Balance Factor
│   └── LL, RR, LR, RL Rotations
└── Heap
    ├── Min-Heap / Max-Heap
    ├── Heapify
    └── Priority Queue
```

---

## Time Complexity Cheat Sheet

| Operation | BST (Avg) | BST (Worst) | AVL Tree | Heap |
|---|---|---|---|---|
| Search | O(log n) | O(n) | O(log n) | O(n) |
| Insert | O(log n) | O(n) | O(log n) | O(log n) |
| Delete | O(log n) | O(n) | O(log n) | O(log n) |
| Traversal | O(n) | O(n) | O(n) | O(n) |

---

## Learning Path

```
Binary Tree → BST → Traversals → AVL Tree → Heap → Problems
```

Start with Binary Tree to understand the fundamentals, then move through each topic sequentially. Practice with the Problems file after completing each section.

---

> **Next:** [Binary Tree](./Binary-Tree.md) — Understanding tree fundamentals.
