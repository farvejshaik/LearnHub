# AVL Tree

> Self-balancing binary search tree with guaranteed O(log n) operations through rotations.

**Phase:** 3 - Trees & Graphs | **Time:** 2h

[Back to Index](../README.md) | [Previous: Traversals](./Traversals.md) | [Next: Heap](./Heap.md)

---

## Table of Contents

- [What is an AVL Tree](#what-is-an-avl-tree)
- [Balance Factor](#balance-factor)
- [Rotations](#rotations)
- [Insertion](#insertion)
- [Deletion](#deletion)
- [Python Implementation](#python-implementation)
- [Complexity Analysis](#complexity-analysis)

---

## What is an AVL Tree

An **AVL tree** (named after inventors Adelson-Velsky and Landis) is a **self-balancing BST** where the height difference between left and right subtrees of every node is at most 1.

```
AVL Tree:                    NOT AVL:
      30 (BF=0)                   30 (BF=2)
     /  \                         /
   20    40 (BF=0)              20
  (BF=0) /                    (BF=1)
  /  \  35 (BF=0)             10
 10  25                       (BF=0)
(BF=0)

Left subtree height: 1
Right subtree height: 1
Difference: 0 ✓
```

### Why AVL Trees?

| Problem | Solution |
|---|---|
| BST can degenerate to O(n) | AVL guarantees O(log n) |
| Unbalanced insertions | Automatic rotations |
| Performance unpredictable | Worst case O(log n) guaranteed |

---

## Balance Factor

The **balance factor** of a node is:

```
BF(node) = height(left subtree) - height(right subtree)
```

### Valid Values

| Balance Factor | Status |
|---|---|
| -1, 0, +1 | Balanced ✓ |
| < -1 or > +1 | Unbalanced ✗ |

### Example

```
            30 (BF=0)
           /  \
     (BF=1)    (BF=0)
      20       40
     / \      / \
(BF=0)(BF=0)(BF=0)(BF=0)
    10  25   35  45

Heights:
  10: h=0, BF=0
  25: h=0, BF=0
  45: h=0, BF=0
  35: h=0, BF=0
  20: h=1, BF=1
  40: h=1, BF=0
  30: h=2, BF=0
```

---

## Rotations

When insertion or deletion causes imbalance (|BF| > 1), we perform **rotations** to restore balance.

### Four Types of Imbalance

```
LL Imbalance:      RR Imbalance:      LR Imbalance:      RL Imbalance:
    z                  z                  z                  z
   / \               / \               / \                / \
  y   T4            T1   y            y   T4             T1   y
 / \                   / \           / \                     / \
x   T3                T2  x         x   T3                  T3  x
/ \   / \            / \ / \       / \   / \                / \ / \
T1 T2 T3 T4         T1 T2 T3 T4   T1 T2 T3 T4            T1 T2 T3 T4

Needs LL rotation   Needs RR rotation Needs LR rotation Needs RL rotation
```

### LL Rotation (Right Rotation)

Used when left subtree is too tall (left-left case).

```
Before:       After:
    z            y
   / \          / \
  y   T4  →    x   z
 / \          / \ / \
x   T3       T1 T2 T3 T4
/ \
T1 T2
```

```python
def rotate_right(z: AVLNode) -> AVLNode:
    """Perform right rotation around z."""
    y = z.left
    T3 = y.right

    # Perform rotation
    y.right = z
    z.left = T3

    # Update heights
    z.height = 1 + max(get_height(z.left), get_height(z.right))
    y.height = 1 + max(get_height(y.left), get_height(y.right))

    return y  # New root
```

### RR Rotation (Left Rotation)

Used when right subtree is too tall (right-right case).

```
Before:       After:
  z              y
 / \            / \
T1   y    →    z   x
    / \        / \ / \
   T2  x      T1 T2 T3 T4
      / \
     T3 T4
```

```python
def rotate_left(z: AVLNode) -> AVLNode:
    """Perform left rotation around z."""
    y = z.right
    T2 = y.left

    # Perform rotation
    y.left = z
    z.right = T2

    # Update heights
    z.height = 1 + max(get_height(z.left), get_height(z.right))
    y.height = 1 + max(get_height(y.left), get_height(y.right))

    return y  # New root
```

### LR Rotation (Left-Right Rotation)

Used when left subtree's right child is too tall.

```
Before:       After:
    z            x
   / \          / \
  y   T4       y   z
 / \          / \ / \
T1   x        T1 T2 T3 T4
    / \
   T2 T3
```

```python
def rotate_left_right(z: AVLNode) -> AVLNode:
    """Perform LR rotation (left rotate left child, then right rotate)."""
    z.left = rotate_left(z.left)
    return rotate_right(z)
```

### RL Rotation (Right-Left Rotation)

Used when right subtree's left child is too tall.

```
Before:       After:
  z              x
 / \            / \
T1   y    →    z   y
    / \        / \ / \
   x   T4     T1 T2 T3 T4
  / \
 T2 T3
```

```python
def rotate_right_left(z: AVLNode) -> AVLNode:
    """Perform RL rotation (right rotate right child, then left rotate)."""
    z.right = rotate_right(z.right)
    return rotate_left(z)
```

---

## Insertion

### Algorithm

```
1. Perform standard BST insertion
2. Update height of current node
3. Check balance factor
4. If unbalanced, apply appropriate rotation:
   - Left-Left (BF > 1, val < left.val)    → Right rotation
   - Right-Right (BF < -1, val > right.val) → Left rotation
   - Left-Right (BF > 1, val > left.val)    → Left-Right rotation
   - Right-Left (BF < -1, val < right.val)  → Right-Left rotation
```

### Visual Insert Sequence

```
Insert: 10, 20, 30, 40, 50, 25

Step 1: Insert 10
    10 (BF=0)

Step 2: Insert 20
    10 (BF=-1)
      \
       20 (BF=0)

Step 3: Insert 30 — RR imbalance at 10!
    10 (BF=-2) → Left rotate
      \
       20 (BF=-1)
         \
          30 (BF=0)

    After left rotation:
        20 (BF=0)
       /  \
      10   30

Step 4: Insert 40
        20 (BF=-1)
       /  \
      10   30 (BF=-1)
              \
               40

Step 5: Insert 50 — RR imbalance at 20!
        20 (BF=-2) → Left rotate
       /  \
      10   30 (BF=-2)
              \
               40 (BF=-1)
                 \
                  50

    After left rotation at 20:
            30 (BF=0)
           /  \
         20    40 (BF=-1)
        / \      \
      10  25     50 (but we insert 25 first...)

Step 6: Insert 25 — RL imbalance at 30!
        30 (BF=-2)
       /  \
     20    40
    / \      \
  10  25     50

    After RL rotation at 30:
            30 (BF=0)
           /  \
         25    40
        / \      \
      10  20     50
```

---

## Deletion

### Algorithm

```
1. Perform standard BST deletion
2. Update height of current node
3. Check balance factor
4. If unbalanced, apply rotation and update
   - Balance factor > 1:
     - If left child BF >= 0 → Right rotation
     - If left child BF < 0 → Left-Right rotation
   - Balance factor < -1:
     - If right child BF <= 0 → Left rotation
     - If right child BF > 0 → Right-Left rotation
```

### Note

Deletion may require rebalancing **multiple ancestors** up to the root, unlike insertion which needs at most one rebalancing per level.

---

## Python Implementation

```python
from __future__ import annotations
from typing import Any


class AVLNode:
    """A node in an AVL tree."""

    def __init__(self, val: int) -> None:
        self.val = val
        self.left: AVLNode | None = None
        self.right: AVLNode | None = None
        self.height: int = 0


def get_height(node: AVLNode | None) -> int:
    """Get height of node (-1 for None)."""
    if node is None:
        return -1
    return node.height


def update_height(node: AVLNode) -> None:
    """Update height based on children."""
    node.height = 1 + max(get_height(node.left), get_height(node.right))


def get_balance(node: AVLNode | None) -> int:
    """Get balance factor of node."""
    if node is None:
        return 0
    return get_height(node.left) - get_height(node.right)


def rotate_right(z: AVLNode) -> AVLNode:
    """Right rotation."""
    y = z.left
    T3 = y.right

    y.right = z
    z.left = T3

    update_height(z)
    update_height(y)
    return y


def rotate_left(z: AVLNode) -> AVLNode:
    """Left rotation."""
    y = z.right
    T2 = y.left

    y.left = z
    z.right = T2

    update_height(z)
    update_height(y)
    return y


def rebalance(node: AVLNode) -> AVLNode:
    """Rebalance a node if needed."""
    update_height(node)
    balance = get_balance(node)

    # Left heavy
    if balance > 1:
        if get_balance(node.left) < 0:
            node.left = rotate_left(node.left)
        return rotate_right(node)

    # Right heavy
    if balance < -1:
        if get_balance(node.right) > 0:
            node.right = rotate_right(node.right)
        return rotate_left(node)

    return node


class AVLTree:
    """AVL Tree implementation."""

    def __init__(self) -> None:
        self.root: AVLNode | None = None

    def insert(self, val: int) -> None:
        """Insert a value into the AVL tree."""
        self.root = self._insert(self.root, val)

    def _insert(self, node: AVLNode | None, val: int) -> AVLNode:
        """Recursive insert with rebalancing."""
        if node is None:
            return AVLNode(val)

        if val < node.val:
            node.left = self._insert(node.left, val)
        elif val > node.val:
            node.right = self._insert(node.right, val)
        else:
            return node  # Duplicate, no insert

        return rebalance(node)

    def delete(self, val: int) -> None:
        """Delete a value from the AVL tree."""
        self.root = self._delete(self.root, val)

    def _delete(self, node: AVLNode | None, val: int) -> AVLNode | None:
        """Recursive delete with rebalancing."""
        if node is None:
            return None

        if val < node.val:
            node.left = self._delete(node.left, val)
        elif val > node.val:
            node.right = self._delete(node.right, val)
        else:
            # Found node to delete
            if node.left is None:
                return node.right
            if node.right is None:
                return node.left

            # Two children: get inorder successor
            successor = self._find_min(node.right)
            node.val = successor.val
            node.right = self._delete(node.right, successor.val)

        return rebalance(node)

    def _find_min(self, node: AVLNode) -> AVLNode:
        """Find the minimum node in subtree."""
        current = node
        while current.left is not None:
            current = current.left
        return current

    def search(self, val: int) -> bool:
        """Search for a value in the AVL tree."""
        return self._search(self.root, val)

    def _search(self, node: AVLNode | None, val: int) -> bool:
        """Recursive search."""
        if node is None:
            return False
        if val == node.val:
            return True
        elif val < node.val:
            return self._search(node.left, val)
        else:
            return self._search(node.right, val)

    def inorder(self) -> list[int]:
        """Return inorder traversal."""
        result: list[int] = []
        self._inorder(self.root, result)
        return result

    def _inorder(self, node: AVLNode | None, result: list[int]) -> None:
        if node is None:
            return
        self._inorder(node.left, result)
        result.append(node.val)
        self._inorder(node.right, result)

    def height(self) -> int:
        """Return height of tree."""
        return get_height(self.root)
```

---

## Complexity Analysis

| Operation | Time | Space |
|---|---|---|
| Search | O(log n) | O(log n) |
| Insert | O(log n) | O(log n) |
| Delete | O(log n) | O(log n) |
| Traversal | O(n) | O(n) |

### Why O(log n) Guaranteed?

```
AVL tree with n nodes has height h ≤ 1.44 × log₂(n)

For n = 1,000,000:
  Unbalanced BST worst case: 1,000,000 comparisons
  AVL tree worst case:       ~29 comparisons

For n = 1,000,000,000:
  Unbalanced BST worst case: 1,000,000,000 comparisons
  AVL tree worst case:       ~44 comparisons
```

### AVL vs Regular BST

| Aspect | BST | AVL Tree |
|---|---|---|
| Average height | O(log n) | ~1.44 × log n |
| Worst height | O(n) | ~1.44 × log n |
| Insert overhead | None | Rotations |
| Search speed | Variable | Guaranteed fast |
| Use case | Random data | Adversarial data |

---

## Summary

| Concept | Key Point |
|---|---|
| Balance factor | height(left) - height(right), must be -1, 0, or 1 |
| LL imbalance | Right rotation |
| RR imbalance | Left rotation |
| LR imbalance | Left-Right rotation |
| RL imbalance | Right-Left rotation |
| Height update | After every rotation |
| Guaranteed | O(log n) for all operations |

---

> **Next:** [Heap](./Heap.md) — Complete binary tree with ordering property.
