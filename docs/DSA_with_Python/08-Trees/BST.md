# Binary Search Tree

> Efficient searching and ordering using BST properties — insert, search, delete, and validation.

**Phase:** 3 - Trees & Graphs | **Time:** 2h

[Back to Index](../README.md) | [Previous: Binary Tree](./Binary-Tree.md) | [Next: Traversals](./Traversals.md)

---

## Table of Contents

- [What is a BST](#what-is-a-bst)
- [BST Properties](#bst-properties)
- [Insert Operation](#insert-operation)
- [Search Operation](#search-operation)
- [Delete Operation](#delete-operation)
- [Inorder Successor and Predecessor](#inorder-successor-and-predecessor)
- [Validation](#validation)
- [Time Complexity Analysis](#time-complexity-analysis)

---

## What is a BST

A **Binary Search Tree (BST)** is a binary tree where every node follows the **BST property**:

```
For every node N:
    - All values in N's left subtree  < N.val
    - All values in N's right subtree > N.val
```

### Visual Example

```
            8
           / \
          3   10
         / \    \
        1   6    14
           / \   /
          4   7 13

BST Property Check:
  Node 8: left(3,1,6,4,7) < 8 < right(10,14,13) ✓
  Node 3: left(1) < 3 < right(6,4,7) ✓
  Node 10: left() < 10 < right(14,13) ✓
  Node 6: left(4) < 6 < right(7) ✓
  Node 14: left(13) < 14 < right() ✓
```

### Why BST?

- **Inorder traversal** gives sorted order: `1, 3, 4, 6, 7, 8, 10, 13, 14`
- Search/insert/delete average O(log n)
- Foundation for more advanced structures (AVL, Red-Black trees)

---

## BST Properties

| Property | Description |
|---|---|
| Left subtree | All values < node value |
| Right subtree | All values > node value |
| No duplicates | Typically (can allow with counters) |
| Inorder traversal | Always sorted (ascending) |
| Unique path | One path from root to any value |

---

## Insert Operation

### Algorithm

```
1. Start at root
2. If tree is empty, create new node as root
3. Compare value with current node:
   - If value < current.val → go left
   - If value > current.val → go right
   - If equal → handle duplicate (skip or count)
4. When reaching an empty spot, insert new node
```

### Recursive Implementation

```python
def insert(root: TreeNode | None, val: int) -> TreeNode:
    """Insert a value into the BST and return the root."""
    if root is None:
        return TreeNode(val)

    if val < root.val:
        root.left = insert(root.left, val)
    elif val > root.val:
        root.right = insert(root.right, val)
    # Duplicate values are ignored

    return root
```

### Iterative Implementation

```python
def insert_iterative(root: TreeNode | None, val: int) -> TreeNode:
    """Insert a value into the BST iteratively."""
    new_node = TreeNode(val)

    if root is None:
        return new_node

    current = root
    while True:
        if val < current.val:
            if current.left is None:
                current.left = new_node
                break
            current = current.left
        elif val > current.val:
            if current.right is None:
                current.right = new_node
                break
            current = current.right
        else:
            return root  # Duplicate, no insert

    return root
```

### Visual Insert Sequence

```
Insert: 8, 3, 10, 1, 6, 14, 4, 7, 13

Step 1: Insert 8
        8

Step 2: Insert 3
        8
       /
      3

Step 3: Insert 10
        8
       / \
      3   10

Step 4: Insert 1
        8
       / \
      3   10
     /
    1

Step 5: Insert 6
        8
       / \
      3   10
     / \
    1   6

Step 6: Insert 14
        8
       / \
      3   10
     / \    \
    1   6    14

Step 7: Insert 4
        8
       / \
      3   10
     / \    \
    1   6    14
       /
      4

Step 8: Insert 7
        8
       / \
      3   10
     / \    \
    1   6    14
       / \   /
      4   7 13 (later)

Step 9: Insert 13
        8
       / \
      3   10
     / \    \
    1   6    14
       / \   /
      4   7 13
```

---

## Search Operation

### Algorithm

```
1. Start at root
2. If current node is None → not found
3. If value == current.val → found
4. If value < current.val → search left subtree
5. If value > current.val → search right subtree
```

### Recursive Implementation

```python
def search(root: TreeNode | None, val: int) -> TreeNode | None:
    """Search for a value in the BST."""
    if root is None or root.val == val:
        return root

    if val < root.val:
        return search(root.left, val)
    return search(root.right, val)
```

### Iterative Implementation

```python
def search_iterative(root: TreeNode | None, val: int) -> TreeNode | None:
    """Search for a value iteratively (O(1) space)."""
    current = root
    while current is not None:
        if val == current.val:
            return current
        elif val < current.val:
            current = current.left
        else:
            current = current.right
    return None
```

### Visual Search Example

```
Search for 7 in:
        8
       / \
      3   10
     / \    \
    1   6    14
       / \   /
      4   7 13

Step 1: 7 < 8 → go left
Step 2: 7 > 3 → go right
Step 3: 7 > 6 → go right
Step 4: Found 7 ✓

Path: 8 → 3 → 6 → 7 (4 comparisons)
```

---

## Delete Operation

Delete has three cases:

### Case 1: Node is a Leaf

Simply remove the node.

```
Delete 4:
        8               8
       / \             / \
      3   10    →     3   10
     / \    \        / \    \
    1   6    14     1   6    14
       / \   /          \   /
      4   7 13           7 13
```

### Case 2: Node has One Child

Replace the node with its child.

```
Delete 10:
        8               8
       / \             / \
      3   10    →     3   14
     / \    \        / \   /
    1   6    14     1   6 13
       / \   /
      4   7 13
```

### Case 3: Node has Two Children

Find the **inorder successor** (smallest in right subtree) or **inorder predecessor** (largest in left subtree), copy its value, then delete that successor/predecessor.

```
Delete 8:
        8               10
       / \             / \
      3   10    →     3   14
     / \    \        / \   /
    1   6    14     1   6 13
       / \   /
      4   7 13

1. Find inorder successor of 8 → 10 (smallest in right subtree)
2. Replace 8's value with 10
3. Delete the original node 10
```

### Implementation

```python
def delete(root: TreeNode | None, val: int) -> TreeNode | None:
    """Delete a value from the BST."""
    if root is None:
        return None

    if val < root.val:
        root.left = delete(root.left, val)
    elif val > root.val:
        root.right = delete(root.right, val)
    else:
        # Case 1 & 2: No child or one child
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left

        # Case 3: Two children
        # Find inorder successor (smallest in right subtree)
        successor = find_min(root.right)
        root.val = successor.val
        root.right = delete(root.right, successor.val)

    return root


def find_min(root: TreeNode) -> TreeNode:
    """Find the node with minimum value."""
    current = root
    while current.left is not None:
        current = current.left
    return current
```

---

## Inorder Successor and Predecessor

### Inorder Successor

The node that comes **immediately after** a given node in inorder traversal.

```
Inorder: 1, 3, 4, 6, 7, 8, 10, 13, 14

Successor of 3  → 4
Successor of 7  → 8
Successor of 8  → 10
Successor of 14 → None (no successor)
```

**Algorithm:**
```
1. If node has a right subtree:
   → Successor is the leftmost node in right subtree
2. If no right subtree:
   → Go up until you find a parent where you came from the left child
```

```python
def inorder_successor(
    root: TreeNode | None, node: TreeNode
) -> TreeNode | None:
    """Find the inorder successor of a given node."""
    # Case 1: Right subtree exists
    if node.right is not None:
        return find_min(node.right)

    # Case 2: Go up to find ancestor
    successor = None
    current = root

    while current is not None:
        if node.val < current.val:
            successor = current
            current = current.left
        elif node.val > current.val:
            current = current.right
        else:
            break

    return successor
```

### Inorder Predecessor

The node that comes **immediately before** a given node in inorder traversal.

```python
def inorder_predecessor(
    root: TreeNode | None, node: TreeNode
) -> TreeNode | None:
    """Find the inorder predecessor of a given node."""
    # Case 1: Left subtree exists
    if node.left is not None:
        return find_max(node.left)

    # Case 2: Go up to find ancestor
    predecessor = None
    current = root

    while current is not None:
        if node.val > current.val:
            predecessor = current
            current = current.right
        elif node.val < current.val:
            current = current.left
        else:
            break

    return predecessor


def find_max(root: TreeNode) -> TreeNode:
    """Find the node with maximum value."""
    current = root
    while current.right is not None:
        current = current.right
    return current
```

---

## Validation

### Check if a Tree is a Valid BST

```python
def is_valid_bst(
    root: TreeNode | None,
    min_val: float = float("-inf"),
    max_val: float = float("inf"),
) -> bool:
    """Check if the tree satisfies the BST property."""
    if root is None:
        return True

    if root.val <= min_val or root.val >= max_val:
        return False

    return (
        is_valid_bst(root.left, min_val, root.val)
        and is_valid_bst(root.right, root.val, max_val)
    )
```

### Using Inorder Traversal

```python
def is_valid_bst_inorder(root: TreeNode | None) -> bool:
    """Validate BST using inorder traversal (should be strictly increasing)."""
    stack: list[TreeNode] = []
    current = root
    prev_val: float = float("-inf")

    while stack or current:
        while current is not None:
            stack.append(current)
            current = current.left

        current = stack.pop()

        if current.val <= prev_val:
            return False
        prev_val = current.val

        current = current.right

    return True
```

### Common Mistake

```python
# WRONG: This doesn't check the full BST property
def is_valid_bst_wrong(root: TreeNode | None) -> bool:
    if root is None:
        return True
    if root.left and root.left.val >= root.val:
        return False
    if root.right and root.right.val <= root.val:
        return False
    return is_valid_bst_wrong(root.left) and is_valid_bst_wrong(root.right)

# This fails for:
#       5
#      / \
#     1   6
#        / \
#       3   7
# Node 3 is in the right subtree of 5 but 3 < 5, violating BST property.
# The wrong check only compares direct children.
```

---

## Time Complexity Analysis

| Operation | Average Case | Worst Case | Notes |
|---|---|---|---|
| Search | O(log n) | O(n) | Worst when skewed |
| Insert | O(log n) | O(n) | Same as search |
| Delete | O(log n) | O(n) | Finding successor adds O(h) |
| Traversal | O(n) | O(n) | Always visits all nodes |
| Find Min/Max | O(log n) | O(n) | Follow one path |
| Height | O(log n) | O(n) | Depends on balance |

### Worst Case Scenario

```
Skewed tree (sorted input without balancing):

Insert: 1, 2, 3, 4, 5, 6, 7

        1
         \
          2
           \
            3
             \
              4
               \
                5
                 \
                  6
                   \
                    7

Height = 6 (should be ~3 for balanced)
Search for 7 = 7 comparisons (O(n) instead of O(log n))
```

### Average Case

For random insertions, the expected height is approximately **1.44 × log₂(n)**, giving O(log n) operations.

### Space Complexity

| Operation | Recursive | Iterative |
|---|---|---|
| Search | O(h) call stack | O(1) |
| Insert | O(h) call stack | O(1) |
| Delete | O(h) call stack | O(1) |

Where h = height of tree (log n average, n worst).

---

## Summary

| Concept | Key Point |
|---|---|
| BST Property | left < root < right |
| Inorder traversal | Gives sorted order |
| Insert | O(log n) average, O(n) worst |
| Search | O(log n) average, O(n) worst |
| Delete 2 children | Replace with inorder successor |
| Successor | Leftmost in right subtree |
| Predecessor | Rightmost in left subtree |
| Validation | Check min/max bounds recursively |

---

> **Next:** [Tree Traversals](./Traversals.md) — DFS, BFS, and Morris traversal techniques.
