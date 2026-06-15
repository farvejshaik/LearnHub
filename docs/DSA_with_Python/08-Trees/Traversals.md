# Tree Traversals

> DFS (Inorder, Preorder, Postorder), BFS (Level-order), and Morris traversal — recursive and iterative implementations.

**Phase:** 3 - Trees & Graphs | **Time:** 2h

[Back to Index](../README.md) | [Previous: BST](./BST.md) | [Next: AVL Tree](./AVL.md)

---

## Table of Contents

- [Traversal Overview](#traversal-overview)
- [Inorder Traversal (LNR)](#inorder-traversal-lnr)
- [Preorder Traversal (NLR)](#preorder-traversal-nlr)
- [Postorder Traversal (LRN)](#postorder-traversal-lrn)
- [Level-order Traversal (BFS)](#level-order-traversal-bfs)
- [Morris Traversal](#morris-traversal)
- [When to Use Each](#when-to-use-each)

---

## Traversal Overview

Tree traversal means visiting **every node** in a tree exactly once. There are two main categories:

```
Tree Traversals
├── DFS (Depth-First Search)
│   ├── Inorder   (Left, Node, Right)   → LNR
│   ├── Preorder  (Node, Left, Right)   → NLR
│   └── Postorder (Left, Right, Node)   → LRN
└── BFS (Breadth-First Search)
    └── Level-order (Visit level by level)
```

### Example Tree

```
            1
           / \
          2   3
         / \   \
        4   5   6
           /
          7
```

---

## Inorder Traversal (LNR)

**Order:** Left → Node → Right

```
            1
           / \
          2   3
         / \   \
        4   5   6
           /
          7

Inorder: 4, 2, 7, 5, 1, 3, 6
```

### Key Property

For a **BST**, inorder traversal produces **sorted ascending** order.

### Recursive Implementation

```python
def inorder_recursive(root: TreeNode | None) -> list[int]:
    """Inorder traversal using recursion."""
    result: list[int] = []

    def traverse(node: TreeNode | None) -> None:
        if node is None:
            return
        traverse(node.left)       # L
        result.append(node.val)   # N
        traverse(node.right)      # R

    traverse(root)
    return result
```

### Iterative Implementation

```python
def inorder_iterative(root: TreeNode | None) -> list[int]:
    """Inorder traversal using explicit stack."""
    result: list[int] = []
    stack: list[TreeNode] = []
    current = root

    while stack or current:
        # Go to leftmost node
        while current is not None:
            stack.append(current)
            current = current.left

        # Process node
        current = stack.pop()
        result.append(current.val)

        # Move to right subtree
        current = current.right

    return result
```

### Visual Walkthrough

```
            1
           / \
          2   3
         / \   \
        4   5   6
           /
          7

Stack operations:
Push 1, Push 2, Push 4
Pop 4 → [4]
Pop 2 → [4, 2]
Push 5, Push 7
Pop 7 → [4, 2, 7]
Pop 5 → [4, 2, 7, 5]
Pop 1 → [4, 2, 7, 5, 1]
Push 3, Push 6 (no left)
Pop 3 → [4, 2, 7, 5, 1, 3]
Pop 6 → [4, 2, 7, 5, 1, 3, 6]

Final: [4, 2, 7, 5, 1, 3, 6]
```

---

## Preorder Traversal (NLR)

**Order:** Node → Left → Right

```
            1
           / \
          2   3
         / \   \
        4   5   6
           /
          7

Preorder: 1, 2, 4, 5, 7, 3, 6
```

### Key Property

Preorder is useful for **serializing** a tree (creating a copy).

### Recursive Implementation

```python
def preorder_recursive(root: TreeNode | None) -> list[int]:
    """Preorder traversal using recursion."""
    result: list[int] = []

    def traverse(node: TreeNode | None) -> None:
        if node is None:
            return
        result.append(node.val)   # N
        traverse(node.left)       # L
        traverse(node.right)      # R

    traverse(root)
    return result
```

### Iterative Implementation

```python
def preorder_iterative(root: TreeNode | None) -> list[int]:
    """Preorder traversal using explicit stack."""
    if root is None:
        return []

    result: list[int] = []
    stack: list[TreeNode] = [root]

    while stack:
        node = stack.pop()
        result.append(node.val)

        # Push right first so left is processed first
        if node.right is not None:
            stack.append(node.right)
        if node.left is not None:
            stack.append(node.left)

    return result
```

### Visual Walkthrough

```
Stack: [1]
Pop 1 → [1], push 3, push 2
Stack: [3, 2]
Pop 2 → [1, 2], push 5, push 4
Stack: [3, 5, 4]
Pop 4 → [1, 2, 4]
Pop 5 → [1, 2, 4, 5], push 7
Stack: [3, 7]
Pop 7 → [1, 2, 4, 5, 7]
Pop 3 → [1, 2, 4, 5, 7, 3], push 6
Stack: [6]
Pop 6 → [1, 2, 4, 5, 7, 3, 6]

Final: [1, 2, 4, 5, 7, 3, 6]
```

---

## Postorder Traversal (LRN)

**Order:** Left → Right → Node

```
            1
           / \
          2   3
         / \   \
        4   5   6
           /
          7

Postorder: 4, 7, 5, 2, 6, 3, 1
```

### Key Property

Postorder is useful for **deleting** a tree (process children before parent) and for **evaluating expression trees**.

### Recursive Implementation

```python
def postorder_recursive(root: TreeNode | None) -> list[int]:
    """Postorder traversal using recursion."""
    result: list[int] = []

    def traverse(node: TreeNode | None) -> None:
        if node is None:
            return
        traverse(node.left)       # L
        traverse(node.right)      # R
        result.append(node.val)   # N

    traverse(root)
    return result
```

### Iterative Implementation (Two Stacks)

```python
def postorder_two_stacks(root: TreeNode | None) -> list[int]:
    """Postorder using two stacks."""
    if root is None:
        return []

    stack1: list[TreeNode] = [root]
    stack2: list[int] = []

    while stack1:
        node = stack1.pop()
        stack2.append(node.val)

        if node.left is not None:
            stack1.append(node.left)
        if node.right is not None:
            stack1.append(node.right)

    return stack2[::-1]
```

### Iterative Implementation (One Stack)

```python
def postorder_one_stack(root: TreeNode | None) -> list[int]:
    """Postorder using one stack."""
    result: list[int] = []
    stack: list[TreeNode] = []
    current = root
    last_visited: TreeNode | None = None

    while stack or current:
        while current is not None:
            stack.append(current)
            current = current.left

        node = stack[-1]

        if node.right is not None and node.right != last_visited:
            current = node.right
        else:
            result.append(node.val)
            last_visited = stack.pop()

    return result
```

### Visual Walkthrough

```
Two-stack approach:

Stack1: [1]    Stack2: []
Pop 1 → Stack1: [2, 3]    Stack2: [1]
Pop 3 → Stack1: [2, 6]    Stack2: [1, 3]
Pop 6 → Stack1: [2]       Stack2: [1, 3, 6]
Pop 2 → Stack1: [4, 5]    Stack2: [1, 3, 6, 2]
Pop 5 → Stack1: [4, 7]    Stack2: [1, 3, 6, 2, 5]
Pop 7 → Stack1: [4]       Stack2: [1, 3, 6, 2, 5, 7]
Pop 4 → Stack1: []        Stack2: [1, 3, 6, 2, 5, 7, 4]

Reverse Stack2: [4, 7, 5, 2, 6, 3, 1]
```

---

## Level-order Traversal (BFS)

Visit nodes **level by level**, left to right.

```
            1          Level 0
           / \
          2   3        Level 1
         / \   \
        4   5   6      Level 2
           /
          7            Level 3

Level-order: 1, 2, 3, 4, 5, 6, 7
```

### Basic Implementation

```python
from collections import deque


def level_order(root: TreeNode | None) -> list[int]:
    """Basic level-order traversal (BFS)."""
    if root is None:
        return []

    result: list[int] = []
    queue: deque[TreeNode] = deque([root])

    while queue:
        node = queue.popleft()
        result.append(node.val)

        if node.left is not None:
            queue.append(node.left)
        if node.right is not None:
            queue.append(node.right)

    return result
```

### Level-by-Level Grouping

```python
def level_order_grouped(root: TreeNode | None) -> list[list[int]]:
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

            if node.left is not None:
                queue.append(node.left)
            if node.right is not None:
                queue.append(node.right)

        result.append(level)

    return result
```

### Zigzag Level Order

```python
def zigzag_level_order(root: TreeNode | None) -> list[list[int]]:
    """Level-order traversal in zigzag pattern."""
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

            if node.left is not None:
                queue.append(node.left)
            if node.right is not None:
                queue.append(node.right)

        result.append(list(level))
        left_to_right = not left_to_right

    return result
```

### Visual Walkthrough

```
            1
           / \
          2   3
         / \   \
        4   5   6
           /
          7

Queue operations:
Level 0: [1] → visit 1, enqueue 2, 3
Level 1: [2, 3] → visit 2, visit 3, enqueue 4, 5, 6
Level 2: [4, 5, 6] → visit 4, visit 5, visit 6, enqueue 7
Level 3: [7] → visit 7

Result: [1, 2, 3, 4, 5, 6, 7]
Grouped: [[1], [2, 3], [4, 5, 6], [7]]
```

---

## Morris Traversal

Morris traversal achieves **O(1) space** (no stack, no recursion) by temporarily modifying the tree structure using threaded binary trees.

### Inorder Morris Traversal

```python
def morris_inorder(root: TreeNode | None) -> list[int]:
    """Inorder traversal using O(1) space (Morris algorithm)."""
    result: list[int] = []
    current = root

    while current is not None:
        if current.left is None:
            # No left subtree, visit current and go right
            result.append(current.val)
            current = current.right
        else:
            # Find inorder predecessor
            predecessor = current.left
            while predecessor.right is not None and predecessor.right != current:
                predecessor = predecessor.right

            if predecessor.right is None:
                # Create thread: predecessor → current
                predecessor.right = current
                current = current.left
            else:
                # Thread exists, remove it and visit current
                predecessor.right = None
                result.append(current.val)
                current = current.right

    return result
```

### Visual Walkthrough

```
            1
           / \
          2   3
         / \
        4   5

Step 1: current=1, has left subtree
        Find predecessor of 1: node 5
        Create thread: 5.right = 1
        current = 2

Step 2: current=2, has left subtree
        Find predecessor of 2: node 4
        Create thread: 4.right = 2
        current = 4

Step 3: current=4, no left subtree
        Visit 4, current = 4.right = 2 (via thread)

Step 4: current=2, has left subtree
        Find predecessor: node 4
        4.right == 2 (thread exists!)
        Remove thread: 4.right = None
        Visit 2, current = 2.right = 5

Step 5: current=5, no left subtree
        Visit 5, current = 5.right = 1 (via thread)

Step 6: current=1, has left subtree
        Find predecessor: node 5
        5.right == 1 (thread exists!)
        Remove thread: 5.right = None
        Visit 1, current = 1.right = 3

Step 7: current=3, no left subtree
        Visit 3, current = None

Result: [4, 2, 5, 1, 3]
```

### Preorder Morris Traversal

```python
def morris_preorder(root: TreeNode | None) -> list[int]:
    """Preorder traversal using O(1) space."""
    result: list[int] = []
    current = root

    while current is not None:
        if current.left is None:
            result.append(current.val)
            current = current.right
        else:
            predecessor = current.left
            while predecessor.right is not None and predecessor.right != current:
                predecessor = predecessor.right

            if predecessor.right is None:
                # Visit BEFORE creating thread (preorder)
                result.append(current.val)
                predecessor.right = current
                current = current.left
            else:
                predecessor.right = None
                current = current.right

    return result
```

### Complexity

| Aspect | Morris Traversal |
|---|---|
| Time | O(n) |
| Space | O(1) |
| Modification | Temporarily modifies tree, restores after |

---

## When to Use Each

| Traversal | Use Case |
|---|---|
| **Inorder** | BST → sorted order; validate BST |
| **Preorder** | Serialize tree; create copy; prefix expressions |
| **Postorder** | Delete tree; evaluate expression trees; find dependencies |
| **Level-order** | BFS; shortest path; level-wise processing |
| **Morris** | Space-constrained environments; O(1) space needed |

### Expression Tree Example

```
        +
       / \
      *   -
     / \ / \
    3  2 8  1

Inorder:   3 * 2 + 8 - 1  → Infix (need parentheses)
Preorder:  + * 3 2 - 8 1  → Prefix (Polish notation)
Postorder: 3 2 * 8 1 - +  → Postfix (Reverse Polish notation)
                              → Easy to evaluate with stack!
```

---

## Summary

| Method | Order | Space | Recursion? |
|---|---|---|---|
| Inorder | L, N, R | O(h) | Yes (or stack) |
| Preorder | N, L, R | O(h) | Yes (or stack) |
| Postorder | L, R, N | O(h) | Yes (or stack) |
| Level-order | Level by level | O(w) | No (queue) |
| Morris | L, N, or N, L, R | O(1) | No |

Where h = height, w = max width.

---

> **Next:** [AVL Tree](./AVL.md) — Self-balancing BST with guaranteed O(log n).
