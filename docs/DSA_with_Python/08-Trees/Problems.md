# Trees — Problems

> Practice problems covering binary trees, BSTs, traversals, and advanced tree concepts.

**Phase:** 3 - Trees & Graphs | **Time:** 2h

[Back to Index](../README.md) | [Previous: Heap](./Heap.md) | [Back to Trees](./README.md)

---

## Table of Contents

- [Easy](#easy)
  - [1. Maximum Depth of Binary Tree](#1-maximum-depth-of-binary-tree)
  - [2. Same Tree](#2-same-tree)
  - [3. Invert Binary Tree](#3-invert-binary-tree)
- [Medium](#medium)
  - [4. Binary Tree Level Order Traversal](#4-binary-tree-level-order-traversal)
  - [5. Validate Binary Search Tree](#5-validate-binary-search-tree)
  - [6. Lowest Common Ancestor](#6-lowest-common-ancestor)
  - [7. Kth Smallest Element in BST](#7-kth-smallest-element-in-bst)
- [Hard](#hard)
  - [8. Binary Tree Maximum Path Sum](#8-binary-tree-maximum-path-sum)
  - [9. Serialize and Deserialize Binary Tree](#9-serialize-and-deserialize-binary-tree)

---

## Easy

### 1. Maximum Depth of Binary Tree

**Problem:** Given the root of a binary tree, return its maximum depth (number of nodes along the longest path from root to farthest leaf).

```
Input:
        3
       / \
      9   20
         /  \
        15   7

Output: 3 (path 3 → 20 → 15 or 3 → 20 → 7)
```

**Approach:** Recursively compute the depth of left and right subtrees; return max + 1.

```python
class TreeNode:
    def __init__(
        self, val: int = 0,
        left: "TreeNode | None" = None,
        right: "TreeNode | None" = None,
    ) -> None:
        self.val = val
        self.left = left
        self.right = right


def max_depth(root: TreeNode | None) -> int:
    """Return the maximum depth of the binary tree."""
    if root is None:
        return -1
    return 1 + max(max_depth(root.left), max_depth(root.right))
```

**Complexity:** Time O(n), Space O(h) where h = height.

**Follow-up:** Iterative solution using BFS (level-order).

```python
from collections import deque


def max_depth_iterative(root: TreeNode | None) -> int:
    """Iterative BFS approach."""
    if root is None:
        return -1

    depth = 0
    queue: deque[TreeNode] = deque([root])

    while queue:
        depth += 1
        for _ in range(len(queue)):
            node = queue.popleft()
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)

    return depth
```

---

### 2. Same Tree

**Problem:** Given two binary trees, return true if they are structurally identical and nodes have the same values.

```
Tree 1:       Tree 2:
    1             1
   / \           / \
  2   3         2   3

Output: True

Tree 1:       Tree 2:
    1             1
   /               \
  2                 2

Output: False
```

**Approach:** Recursively compare both trees.

```python
def is_same_tree(p: TreeNode | None, q: TreeNode | None) -> bool:
    """Check if two binary trees are identical."""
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

**Complexity:** Time O(n), Space O(h).

---

### 3. Invert Binary Tree

**Problem:** Given the root of a binary tree, invert it (mirror it) and return the root.

```
Input:           Output:
    4               4
   / \             / \
  2   7     →     7   2
 / \ / \         / \ / \
1  3 6  9       9  6 3  1
```

**Approach:** Swap left and right children recursively.

```python
def invert_tree(root: TreeNode | None) -> TreeNode | None:
    """Invert (mirror) a binary tree."""
    if root is None:
        return None

    root.left, root.right = root.right, root.left
    invert_tree(root.left)
    invert_tree(root.right)

    return root
```

**Complexity:** Time O(n), Space O(h).

**Follow-up:** Iterative solution using a queue.

```python
from collections import deque


def invert_tree_iterative(root: TreeNode | None) -> TreeNode | None:
    """Iterative BFS inversion."""
    if root is None:
        return None

    queue: deque[TreeNode] = deque([root])

    while queue:
        node = queue.popleft()
        node.left, node.right = node.right, node.left

        if node.left:
            queue.append(node.left)
        if node.right:
            queue.append(node.right)

    return root
```

---

## Medium

### 4. Binary Tree Level Order Traversal

**Problem:** Return the level-order traversal of a binary tree's node values (left to right, level by level).

```
Input:
        3
       / \
      9   20
         /  \
        15   7

Output: [[3], [9, 20], [15, 7]]
```

**Approach:** Use BFS with a queue, tracking level size.

```python
from collections import deque


def level_order(root: TreeNode | None) -> list[list[int]]:
    """Return level-order traversal grouped by level."""
    if root is None:
        return []

    result: list[list[int]] = []
    queue: deque[TreeNode] = deque([root])

    while queue:
        level_size = len(queue)
        level: list[int] = []

        for _ in range(level_size):
            node = queue.popleft()
            level.append(node.val)

            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)

        result.append(level)

    return result
```

**Complexity:** Time O(n), Space O(n).

**Follow-up:** Zigzag level order traversal.

```python
def zigzag_level_order(root: TreeNode | None) -> list[list[int]]:
    """Zigzag level-order traversal."""
    if root is None:
        return []

    result: list[list[int]] = []
    queue: deque[TreeNode] = deque([root])
    left_to_right = True

    while queue:
        level_size = len(queue)
        level: deque[int] = deque()

        for _ in range(level_size):
            node = queue.popleft()

            if left_to_right:
                level.append(node.val)
            else:
                level.appendleft(node.val)

            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)

        result.append(list(level))
        left_to_right = not left_to_right

    return result
```

---

### 5. Validate Binary Search Tree

**Problem:** Given the root of a binary tree, determine if it is a valid BST.

```
Input:          Input:
    2               5
   / \             / \
  1   3           1   4
                     / \
                    3   6

Output: True     Output: False (4 < 5 but in right subtree)
```

**Approach:** Use min/max bounds to validate each node.

```python
def is_valid_bst(
    root: TreeNode | None,
    min_val: float = float("-inf"),
    max_val: float = float("inf"),
) -> bool:
    """Check if the tree is a valid BST."""
    if root is None:
        return True

    if root.val <= min_val or root.val >= max_val:
        return False

    return (
        is_valid_bst(root.left, min_val, root.val)
        and is_valid_bst(root.right, root.val, max_val)
    )
```

**Complexity:** Time O(n), Space O(h).

**Alternative:** Inorder traversal should be strictly increasing.

```python
def is_valid_bst_inorder(root: TreeNode | None) -> bool:
    """Validate BST using inorder traversal."""
    stack: list[TreeNode] = []
    current = root
    prev: float = float("-inf")

    while stack or current:
        while current:
            stack.append(current)
            current = current.left

        current = stack.pop()

        if current.val <= prev:
            return False
        prev = current.val

        current = current.right

    return True
```

---

### 6. Lowest Common Ancestor

**Problem:** Given a binary tree and two nodes p and q, find their lowest common ancestor (LCA) — the deepest node that has both as descendants.

```
Input:
            3
           / \
          5   1
         / \ / \
        6  2 0  8
          / \
         7   4

LCA(5, 1) = 3
LCA(5, 4) = 5
LCA(6, 4) = 5
```

**Approach:** If current node is p or q, return it. Recurse left and right. If both return non-null, current is LCA.

```python
def lowest_common_ancestor(
    root: TreeNode | None,
    p: TreeNode,
    q: TreeNode,
) -> TreeNode | None:
    """Find the lowest common ancestor of p and q."""
    if root is None or root == p or root == q:
        return root

    left = lowest_common_ancestor(root.left, p, q)
    right = lowest_common_ancestor(root.right, p, q)

    if left and right:
        return root

    return left if left else right
```

**Complexity:** Time O(n), Space O(h).

**Note:** Works for both BST (can use values) and general binary tree.

---

### 7. Kth Smallest Element in BST

**Problem:** Given the root of a BST and an integer k, return the kth smallest element (1-indexed).

```
Input:       k = 3
        3
       / \
      1   4
       \
        2

Inorder: [1, 2, 3, 4]
Output: 3
```

**Approach:** Inorder traversal of BST gives sorted order. Stop at kth element.

```python
def kth_smallest(root: TreeNode | None, k: int) -> int:
    """Find kth smallest element in BST."""
    stack: list[TreeNode] = []
    current = root
    count = 0

    while stack or current:
        while current:
            stack.append(current)
            current = current.left

        current = stack.pop()
        count += 1

        if count == k:
            return current.val

        current = current.right

    raise ValueError("k is larger than tree size")
```

**Complexity:** Time O(h + k), Space O(h).

**Alternative:** Recursive approach.

```python
def kth_smallest_recursive(root: TreeNode | None, k: int) -> int:
    """Recursive inorder approach."""
    count = 0
    result = 0

    def inorder(node: TreeNode | None) -> None:
        nonlocal count, result
        if node is None or count >= k:
            return

        inorder(node.left)
        count += 1
        if count == k:
            result = node.val
            return
        inorder(node.right)

    inorder(root)
    return result
```

---

## Hard

### 8. Binary Tree Maximum Path Sum

**Problem:** A path is defined as a sequence of nodes where each pair of adjacent nodes has an edge. Find the maximum path sum (path can start and end at any node).

```
Input:
        1
       / \
      2   3

Output: 6 (path 2 → 1 → 3)

Input:
       -10
       / \
      9  20
        /  \
       15   7

Output: 42 (path 15 → 20 → 7)
```

**Approach:** At each node, compute max path sum through that node. Track global max.

```python
def max_path_sum(root: TreeNode | None) -> int:
    """Find the maximum path sum in the binary tree."""
    max_sum = float("-inf")

    def max_gain(node: TreeNode | None) -> int:
        nonlocal max_sum

        if node is None:
            return 0

        # Get max gain from left and right (ignore negative contributions)
        left_gain = max(max_gain(node.left), 0)
        right_gain = max(max_gain(node.right), 0)

        # Path through current node
        path_through_node = node.val + left_gain + right_gain
        max_sum = max(max_sum, path_through_node)

        # Return max gain for parent (can only choose one branch)
        return node.val + max(left_gain, right_gain)

    max_gain(root)
    return max_sum
```

**Complexity:** Time O(n), Space O(h).

**Key insight:** A node can contribute to a path through its parent by choosing either left or right (not both), but the path through itself can use both.

---

### 9. Serialize and Deserialize Binary Tree

**Problem:** Design an algorithm to serialize a binary tree to a string and deserialize it back.

```
Input tree:
        1
       / \
      2   3
         / \
        4   5

Serialize: "1,2,#,#,3,4,#,#,5,#,#"
Deserialize: Reconstruct the same tree
```

**Approach:** Use preorder traversal. Mark null nodes with a sentinel.

```python
class Codec:
    """Serialize and deserialize a binary tree."""

    def serialize(self, root: TreeNode | None) -> str:
        """Encodes a tree to a single string."""
        parts: list[str] = []

        def preorder(node: TreeNode | None) -> None:
            if node is None:
                parts.append("#")
                return
            parts.append(str(node.val))
            preorder(node.left)
            preorder(node.right)

        preorder(root)
        return ",".join(parts)

    def deserialize(self, data: str) -> TreeNode | None:
        """Decodes your encoded data to tree."""
        tokens = iter(data.split(","))

        def build() -> TreeNode | None:
            token = next(tokens)
            if token == "#":
                return None
            node = TreeNode(int(token))
            node.left = build()
            node.right = build()
            return node

        return build()
```

**Complexity:** Time O(n), Space O(n).

**Alternative:** Level-order serialization.

```python
from collections import deque


class LevelOrderCodec:
    """Serialize using level-order traversal."""

    def serialize(self, root: TreeNode | None) -> str:
        if root is None:
            return ""

        result: list[str] = []
        queue: deque[TreeNode | None] = deque([root])

        while queue:
            node = queue.popleft()
            if node is None:
                result.append("N")
            else:
                result.append(str(node.val))
                queue.append(node.left)
                queue.append(node.right)

        return ",".join(result)

    def deserialize(self, data: str) -> TreeNode | None:
        if not data:
            return None

        tokens = data.split(",")
        root = TreeNode(int(tokens[0]))
        queue: deque[TreeNode] = deque([root])
        i = 1

        while queue and i < len(tokens):
            node = queue.popleft()

            if tokens[i] != "N":
                node.left = TreeNode(int(tokens[i]))
                queue.append(node.left)
            i += 1

            if i < len(tokens) and tokens[i] != "N":
                node.right = TreeNode(int(tokens[i]))
                queue.append(node.right)
            i += 1

        return root
```

---

## Problem Patterns

| Pattern | Problems | Key Technique |
|---|---|---|
| DFS (Recursive) | 1, 2, 3, 6 | Recursion with return values |
| BFS (Level-order) | 4 | Queue with level tracking |
| BST Property | 5, 7 | Inorder gives sorted order |
| Path Tracking | 8 | Max gain from each node |
| Serialization | 9 | Preorder or level-order with nulls |

---

## Tips for Tree Problems

1. **Start with recursion** — most tree problems have elegant recursive solutions
2. **Think about base cases** — what to return for None node?
3. **Consider both traversals** — DFS and BFS each have strengths
4. **Use the BST property** — inorder = sorted for BST problems
5. **Draw the tree** — visualize before coding
6. **Track state** — use nonlocal or class variables for global state in recursion
7. **Edge cases** — empty tree, single node, skewed tree

---

> [Back to Trees](./README.md) | [Previous: Heap](./Heap.md)
