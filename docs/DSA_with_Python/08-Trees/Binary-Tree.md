# Binary Tree

> Understanding the fundamental tree data structure — terminology, properties, types, and construction.

**Phase:** 3 - Trees & Graphs | **Time:** 2h

[Back to Index](../README.md) | [Previous: README](./README.md) | [Next: BST](./BST.md)

---

## Table of Contents

- [What is a Binary Tree](#what-is-a-binary-tree)
- [Terminology](#terminology)
- [TreeNode Class](#treenode-class)
- [Properties and Theorems](#properties-and-theorems)
- [Types of Binary Trees](#types-of-binary-trees)
- [Construction](#construction)
- [Python Implementation](#python-implementation)

---

## What is a Binary Tree

A **binary tree** is a hierarchical data structure in which each node has **at most two children**, referred to as the **left child** and the **right child**.

```
        1          ← Root
       / \
      2   3        ← Children of 1
     / \   \
    4   5   6      ← Leaves: 4, 5, 6
       /
      7            ← Leaf
```

Key characteristics:
- Each node has 0, 1, or 2 children
- There is exactly one root node
- There is exactly one path from the root to any node
- A tree with no nodes is called an **empty tree** or **null tree**

---

## Terminology

### Core Terms

| Term | Definition |
|---|---|
| **Node** | An element containing a value and references to children |
| **Root** | The topmost node (no parent) |
| **Parent** | A node with a child |
| **Child** | A node connected to a parent |
| **Leaf** | A node with no children |
| **Internal Node** | A node with at least one child |
| **Edge** | Connection between two nodes |
| **Subtree** | A tree formed by a node and all its descendants |

### Depth and Height

| Term | Definition |
|---|---|
| **Depth of a node** | Number of edges from the root to the node |
| **Height of a node** | Number of edges on the longest path from the node to a leaf |
| **Height of tree** | Height of the root node |
| **Level of a node** | Depth + 1 (root is at level 1) |

### Degree

| Term | Definition |
|---|---|
| **Degree of a node** | Number of children it has |
| **Degree of tree** | Maximum degree of any node |

### Visual Example

```
Height of tree = 3

            A (depth=0, height=3, level=1)
           / \
          B   C (depth=1, height=2, level=2)
         / \   \
        D   E   F (depth=2, height=1, level=3)
           / \
          G   H (depth=3, height=0, level=4)

Degree of A = 2, B = 2, C = 1, D = 0, E = 2, F = 0, G = 0, H = 0

Leaves: D, F, G, H
Internal nodes: A, B, C, E
```

---

## TreeNode Class

### Basic Implementation

```python
from __future__ import annotations
from typing import Any


class TreeNode:
    """A node in a binary tree.

    Attributes:
        val: The value stored in the node.
        left: Reference to the left child.
        right: Reference to the right child.
    """

    def __init__(
        self,
        val: Any = None,
        left: TreeNode | None = None,
        right: TreeNode | None = None,
    ) -> None:
        self.val = val
        self.left = left
        self.right = right

    def __repr__(self) -> str:
        return f"TreeNode({self.val})"
```

### Usage

```python
# Create nodes manually
root = TreeNode(1)
root.left = TreeNode(2)
root.right = TreeNode(3)
root.left.left = TreeNode(4)
root.left.right = TreeNode(5)

# Quick helper to build from list
def build_tree(values: list[int | None]) -> TreeNode | None:
    """Build a binary tree from a level-order list (None = missing node)."""
    if not values or values[0] is None:
        return None

    root = TreeNode(values[0])
    queue = [root]
    i = 1

    while i < len(values) and queue:
        node = queue.pop(0)

        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        i += 1

        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i])
            queue.append(node.right)
        i += 1

    return root


# Build tree from list
tree = build_tree([1, 2, 3, 4, 5, None, 6])
```

---

## Properties and Theorems

### Theorem 1: Maximum Nodes at Level L

```
Maximum nodes at level L = 2^L    (root is level 0)
```

### Theorem 2: Maximum Nodes in Tree of Height H

```
Maximum nodes = 2^(H+1) - 1
```

### Theorem 3: Minimum Height

```
Minimum height = ⌊log₂(N)⌋    where N = number of nodes
```

### Theorem 4: Leaf Count Relationship

```
In a non-empty binary tree:
    n₀ = n₂ + 1

where:
    n₀ = number of leaf nodes
    n₂ = number of nodes with degree 2
```

**Proof:**
```
Let n₀ = leaves, n₁ = nodes with 1 child, n₂ = nodes with 2 children
Total nodes: N = n₀ + n₁ + n₂

Edges = N - 1 (property of trees)
Also: Edges = n₁ + 2·n₂ (each node contributes edges by its degree)

Therefore: n₀ + n₁ + n₂ - 1 = n₁ + 2·n₂
           n₀ = n₂ + 1
```

### Additional Properties

| Property | Formula |
|---|---|
| Height of tree with N nodes (min) | ⌊log₂(N)⌋ |
| Height of tree with N nodes (max) | N - 1 (skewed tree) |
| Number of edges | N - 1 |
| Number of null pointers | N + 1 |
| Minimum internal nodes for height H | H |
| Maximum internal nodes for height H | 2^H - 1 |

---

## Types of Binary Trees

### 1. Complete Binary Tree

Every level is **completely filled** except possibly the last, which is filled **from left to right**.

```
       1            ✓ Complete
      / \
     2   3
    / \  /
   4  5 6

       1            ✗ NOT Complete (missing left child at level 2)
      / \
     2   3
      \  /
       5 6
```

- Used in **heap** implementation
- Can be stored efficiently in an array

### 2. Perfect Binary Tree

**All internal nodes** have 2 children and **all leaves** are at the same level.

```
       1            ✓ Perfect
      / \
     2   3
    / \ / \
   4  5 6  7

- Number of nodes: 2^(H+1) - 1
- Number of leaves: 2^H
```

### 3. Full Binary Tree (Strict Binary Tree)

Every node has **0 or 2 children** (no node has exactly 1 child).

```
       1            ✓ Full
      / \
     2   3
    / \
   4   5

       6            ✗ NOT Full (node 3 has 1 child)
      / \
     7   8
    /
   9
```

### 4. Skewed Binary Tree

All nodes have only one child (degenerates to a linked list).

```
Left-skewed:    Right-skewed:
    1                1
   /                  \
  2                    2
 /                      \
3                        3
```

- Height = N - 1
- Operations degrade to O(N)

### 5. Balanced Binary Tree

Height of left and right subtrees of **every node** differs by at most 1.

```
       1            ✓ Balanced (height diff ≤ 1)
      / \
     2   3
    / \
   4   5

       1            ✗ Not balanced
      /
     2
    /
   3
```

### Comparison Table

| Type | All Levels Full? | Last Level | Children per Node |
|---|---|---|---|
| Complete | Yes (except last) | Left to right | 0, 1, or 2 |
| Perfect | Yes | All same level | Always 2 |
| Full | Yes | Varies | 0 or 2 |
| Balanced | Varies | Varies | 0, 1, or 2 |
| Skewed | No | Single path | 0 or 1 |

---

## Construction

### From Preorder and Inorder

```python
def build_from_pre_in(
    preorder: list[int],
    inorder: list[int],
) -> TreeNode | None:
    """Construct binary tree from preorder and inorder traversals."""
    if not preorder or not inorder:
        return None

    root_val = preorder[0]
    root = TreeNode(root_val)

    mid = inorder.index(root_val)

    root.left = build_from_pre_in(preorder[1 : mid + 1], inorder[:mid])
    root.right = build_from_pre_in(preorder[mid + 1 :], inorder[mid + 1 :])

    return root
```

### From Postorder and Inorder

```python
def build_from_post_in(
    postorder: list[int],
    inorder: list[int],
) -> TreeNode | None:
    """Construct binary tree from postorder and inorder traversals."""
    if not postorder or not inorder:
        return None

    root_val = postorder[-1]
    root = TreeNode(root_val)

    mid = inorder.index(root_val)

    root.left = build_from_post_in(postorder[:mid], inorder[:mid])
    root.right = build_from_post_in(postorder[mid:-1], inorder[mid + 1 :])

    return root
```

---

## Python Implementation

### Tree Height

```python
def height(root: TreeNode | None) -> int:
    """Return the height of the tree (-1 for empty tree)."""
    if root is None:
        return -1
    return 1 + max(height(root.left), height(root.right))
```

### Count Nodes

```python
def count_nodes(root: TreeNode | None) -> int:
    """Return the total number of nodes."""
    if root is None:
        return 0
    return 1 + count_nodes(root.left) + count_nodes(root.right)
```

### Count Leaves

```python
def count_leaves(root: TreeNode | None) -> int:
    """Return the number of leaf nodes."""
    if root is None:
        return 0
    if root.left is None and root.right is None:
        return 1
    return count_leaves(root.left) + count_leaves(root.right)
```

### Check if Two Trees are Identical

```python
def is_same_tree(p: TreeNode | None, q: TreeNode | None) -> bool:
    """Check if two binary trees are structurally identical with same values."""
    if p is None and q is None:
        return True
    if p is None or q is None:
        return False
    return (
        p.val == q.val
        and is_same_tree(p.left, q.left)
        and is_same_tree(p.right, q.right)
    )
```

### Mirror a Tree

```python
def mirror(root: TreeNode | None) -> TreeNode | None:
    """Return the mirror of the tree."""
    if root is None:
        return None
    mirrored = TreeNode(root.val)
    mirrored.left = mirror(root.right)
    mirrored.right = mirror(root.left)
    return mirrored
```

---

## Summary

| Concept | Key Point |
|---|---|
| Binary tree | Each node has at most 2 children |
| Height | Longest path from root to leaf |
| Complete tree | Filled left-to-right, used in heaps |
| Perfect tree | All leaves at same level, 2^H - 1 nodes |
| Full tree | Every node has 0 or 2 children |
| Leaf relation | n₀ = n₂ + 1 |
| Null pointers | N + 1 |

---

> **Next:** [Binary Search Tree](./BST.md) — Ordered tree for efficient searching.
