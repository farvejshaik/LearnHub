# Segment Tree

> A binary tree for efficient range queries and point updates on arrays.

**Phase:** 5 - Advanced DSA | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./Trie.md) | [Next](./Fenwick-Tree.md)

---

## Table of Contents

1. [What is a Segment Tree?](#what-is-a-segment-tree)
2. [When to Use Segment Tree](#when-to-use-segment-tree)
3. [Tree Structure](#tree-structure)
4. [Build Operation](#build-operation)
5. [Query Operation](#query-operation)
6. [Update Operation](#update-operation)
7. [Full Implementation](#full-implementation)
8. [Lazy Propagation](#lazy-propagation)
9. [Applications](#applications)
10. [Complexity Analysis](#complexity-analysis)

---

## What is a Segment Tree?

> **Definition:** A Segment Tree is a binary tree where each node represents a range (segment) of the array. It supports efficient range queries and point updates in O(log n) time.

```
Why not just use arrays?

Naive approach:
  query(l, r) → sum(arr[l:r+1])  → O(n) per query
  update(i, val) → arr[i] = val  → O(1) per update

Segment Tree:
  build()       → O(n)
  query(l, r)   → O(log n)
  update(i, val) → O(log n)

If Q queries: O(n + Q × log n) instead of O(Q × n)
```

### Key Properties

```
1. Complete binary tree
2. Leaf nodes = individual array elements
3. Internal nodes = combined result of children
4. Supports any ASSOCIATIVE operation:
   - Sum, min, max, gcd, or, and, xor
5. Array-based implementation (no pointer overhead)
```

---

## When to Use Segment Tree

```
Use Segment Tree when:

✓ Range queries (sum, min, max, gcd, etc.)
✓ Point updates (change one element)
✓ Many queries on the same array
✓ Operation is associative: (a ⊕ b) ⊕ c = a ⊕ (b ⊕ c)

Don't use when:

✗ Only prefix sums needed → Use Prefix Sum array
✗ Only point queries needed → Use regular array
✗ Updates are range-based → Use Lazy Propagation
```

---

## Tree Structure

Array: `[2, 1, 5, 3, 4]`, n = 5

```
Segment Tree for sum queries:

         15
        /    \
      8       7
     / \     / \
    3   5   3   4
   / \  |
  2  1  5

Array representation:
Index:  0    1    2    3    4    5    6    7    8
Value: 15    8    7    3    5    3    4    2    1
       [0,4][0,2][3,4][0,1][2,2][3,3][4,4][0,0][1,1]

For node at index i:
  Left child:  2i + 1
  Right child: 2i + 2
  Parent:      (i - 1) // 2
```

---

## Build Operation

```python
class SegmentTree:
    """
    Segment Tree for range queries with point updates.
    """

    def __init__(self, data: list[int], operation: str = "sum") -> None:
        self.n = len(data)
        self.operation = operation
        self.tree = [0] * (4 * self.n)
        self.data = data[:]

        if self.n > 0:
            self._build(0, 0, self.n - 1)

    def _build(self, node: int, start: int, end: int) -> None:
        if start == end:
            self.tree[node] = self.data[start]
            return

        mid = (start + end) // 2
        left_child = 2 * node + 1
        right_child = 2 * node + 2

        self._build(left_child, start, mid)
        self._build(right_child, mid + 1, end)
        self.tree[node] = self._combine(
            self.tree[left_child], self.tree[right_child]
        )

    def _combine(self, a: int, b: int) -> int:
        if self.operation == "sum":
            return a + b
        elif self.operation == "min":
            return min(a, b)
        elif self.operation == "max":
            return max(a, b)
        return a + b
```

### Build Walkthrough

```
Building tree for [2, 1, 5, 3, 4]:

Step 1: Leaf nodes
  [0,0]=2  [1,1]=1  [2,2]=5  [3,3]=3  [4,4]=4

Step 2: Combine pairs
  [0,1] = 2+1 = 3
  [3,4] = 3+4 = 7

Step 3: Combine higher level
  [0,2] = 3+5 = 8

Step 4: Root
  [0,4] = 8+7 = 15
```

---

## Query Operation

```python
def query(self, left: int, right: int) -> int:
    """Query the result for range [left, right] (inclusive)."""
    return self._query(0, 0, self.n - 1, left, right)

def _query(
    self, node: int, start: int, end: int, left: int, right: int
) -> int:
    # Case 1: No overlap
    if end < left or start > right:
        return self._identity()

    # Case 2: Complete overlap
    if left <= start and end <= right:
        return self.tree[node]

    # Case 3: Partial overlap
    mid = (start + end) // 2
    left_res = self._query(2 * node + 1, start, mid, left, right)
    right_res = self._query(2 * node + 2, mid + 1, end, left, right)
    return self._combine(left_res, right_res)

def _identity(self) -> int:
    if self.operation == "sum":
        return 0
    elif self.operation == "min":
        return float("inf")
    elif self.operation == "max":
        return float("-inf")
    return 0
```

### Query Walkthrough

```
Query [1, 3] on tree for [2, 1, 5, 3, 4]:

Root [0, 4]: Partial overlap → recurse
  Left [0, 2]: Partial overlap → recurse
    Left [0, 1]: Partial overlap → recurse
      [0, 0]: No overlap → return 0
      [1, 1]: Complete overlap → return 1
      Combine: 0 + 1 = 1
    Right [2, 2]: Complete overlap → return 5
    Combine: 1 + 5 = 6
  Right [3, 4]: Partial overlap → recurse
    [3, 3]: Complete overlap → return 3
    [4, 4]: No overlap → return 0
    Combine: 3 + 0 = 3
  Combine: 6 + 3 = 9

Result: arr[1] + arr[2] + arr[3] = 1 + 5 + 3 = 9 ✓
```

---

## Update Operation

```python
def update(self, index: int, value: int) -> None:
    """Update array[index] to value."""
    self.data[index] = value
    self._update(0, 0, self.n - 1, index, value)

def _update(
    self, node: int, start: int, end: int, index: int, value: int
) -> None:
    if start == end:
        self.tree[node] = value
        return

    mid = (start + end) // 2
    if index <= mid:
        self._update(2 * node + 1, start, mid, index, value)
    else:
        self._update(2 * node + 2, mid + 1, end, index, value)

    self.tree[node] = self._combine(
        self.tree[2 * node + 1], self.tree[2 * node + 2]
    )
```

### Update Walkthrough

```
Update index 2 to value 8 (was 5):
Array: [2, 1, 5, 3, 4] → [2, 1, 8, 3, 4]

Before:         After:
    15              18
   /  \           /    \
  8    7    →    11      7
 / \  / \       / \    / \
3   5 3  4     3   8  3   4
```

---

## Full Implementation

```python
class SegmentTree:
    """
    Segment Tree for range queries with point updates.

    Usage:
        st = SegmentTree([2, 1, 5, 3, 4], "sum")
        print(st.query(1, 3))  # 9
        st.update(2, 8)
        print(st.query(1, 3))  # 12
    """

    def __init__(self, data: list[int], operation: str = "sum") -> None:
        self.n = len(data)
        self.operation = operation
        self.tree = [0] * (4 * self.n)
        self.data = data[:]

        if self.n > 0:
            self._build(0, 0, self.n - 1)

    def _build(self, node: int, start: int, end: int) -> None:
        if start == end:
            self.tree[node] = self.data[start]
            return

        mid = (start + end) // 2
        self._build(2 * node + 1, start, mid)
        self._build(2 * node + 2, mid + 1, end)
        self.tree[node] = self._combine(
            self.tree[2 * node + 1], self.tree[2 * node + 2]
        )

    def _combine(self, a: int, b: int) -> int:
        ops = {"sum": lambda x, y: x + y, "min": min, "max": max}
        return ops[self.operation](a, b)

    def _identity(self) -> int:
        if self.operation == "sum":
            return 0
        return float("inf") if self.operation == "min" else float("-inf")

    def query(self, left: int, right: int) -> int:
        return self._query(0, 0, self.n - 1, left, right)

    def _query(
        self, node: int, start: int, end: int, left: int, right: int
    ) -> int:
        if end < left or start > right:
            return self._identity()

        if left <= start and end <= right:
            return self.tree[node]

        mid = (start + end) // 2
        left_res = self._query(2 * node + 1, start, mid, left, right)
        right_res = self._query(2 * node + 2, mid + 1, end, left, right)
        return self._combine(left_res, right_res)

    def update(self, index: int, value: int) -> None:
        self.data[index] = value
        self._update(0, 0, self.n - 1, index, value)

    def _update(
        self, node: int, start: int, end: int, index: int, value: int
    ) -> None:
        if start == end:
            self.tree[node] = value
            return

        mid = (start + end) // 2
        if index <= mid:
            self._update(2 * node + 1, start, mid, index, value)
        else:
            self._update(2 * node + 2, mid + 1, end, index, value)

        self.tree[node] = self._combine(
            self.tree[2 * node + 1], self.tree[2 * node + 2]
        )


# Usage
st = SegmentTree([2, 1, 5, 3, 4], "sum")
print(st.query(0, 4))  # 15
print(st.query(1, 3))  # 9
st.update(2, 8)
print(st.query(0, 4))  # 18

st_min = SegmentTree([3, 1, 4, 1, 5], "min")
print(st_min.query(0, 4))  # 1
```

---

## Lazy Propagation

Lazy Propagation extends Segment Tree to support **range updates** in O(log n).

### The Problem

```
Naive range update: Update [l, r] by adding val
  For each index i in [l, r]:
    update(i, arr[i] + val)  → O(n) per update!

Lazy Propagation: O(log n) per range update
  Instead of updating all leaves immediately,
  "lazy" mark the node and push down when needed.
```

### Lazy Propagation Implementation

```python
class LazySegmentTree:
    """
    Segment Tree with Lazy Propagation for range updates.

    Supports range add update and range sum query.
    """

    def __init__(self, data: list[int]) -> None:
        self.n = len(data)
        self.tree = [0] * (4 * self.n)
        self.lazy = [0] * (4 * self.n)
        self.data = data[:]

        if self.n > 0:
            self._build(0, 0, self.n - 1)

    def _build(self, node: int, start: int, end: int) -> None:
        if start == end:
            self.tree[node] = self.data[start]
            return

        mid = (start + end) // 2
        self._build(2 * node + 1, start, mid)
        self._build(2 * node + 2, mid + 1, end)
        self.tree[node] = self.tree[2 * node + 1] + self.tree[2 * node + 2]

    def _push(self, node: int, start: int, end: int) -> None:
        """Push lazy value to children."""
        if self.lazy[node] == 0:
            return

        mid = (start + end) // 2
        left_count = mid - start + 1
        right_count = end - mid

        self.tree[2 * node + 1] += self.lazy[node] * left_count
        self.tree[2 * node + 2] += self.lazy[node] * right_count
        self.lazy[2 * node + 1] += self.lazy[node]
        self.lazy[2 * node + 2] += self.lazy[node]
        self.lazy[node] = 0

    def range_update(self, left: int, right: int, value: int) -> None:
        """Add value to all elements in [left, right]."""
        self._range_update(0, 0, self.n - 1, left, right, value)

    def _range_update(
        self, node: int, start: int, end: int,
        left: int, right: int, value: int
    ) -> None:
        if end < left or start > right:
            return

        if left <= start and end <= right:
            self.tree[node] += value * (end - start + 1)
            self.lazy[node] += value
            return

        self._push(node, start, end)
        mid = (start + end) // 2
        self._range_update(2 * node + 1, start, mid, left, right, value)
        self._range_update(2 * node + 2, mid + 1, end, left, right, value)
        self.tree[node] = (
            self.tree[2 * node + 1] + self.tree[2 * node + 2]
        )

    def query(self, left: int, right: int) -> int:
        """Query sum over [left, right]."""
        return self._query(0, 0, self.n - 1, left, right)

    def _query(
        self, node: int, start: int, end: int, left: int, right: int
    ) -> int:
        if end < left or start > right:
            return 0
        if left <= start and end <= right:
            return self.tree[node]

        self._push(node, start, end)
        mid = (start + end) // 2
        left_res = self._query(2 * node + 1, start, mid, left, right)
        right_res = self._query(2 * node + 2, mid + 1, end, left, right)
        return left_res + right_res


# Usage
lst = LazySegmentTree([1, 2, 3, 4, 5])
print(lst.query(0, 4))     # 15

lst.range_update(1, 3, 10)  # Add 10 to indices 1, 2, 3
print(lst.query(0, 4))     # 45
print(lst.query(1, 3))     # 39
```

### Lazy Propagation Walkthrough

```
Array: [1, 2, 3, 4, 5]
Range update [1, 3] += 10:

Before:
        15
       /    \
      8      7
     / \    / \
    3   5  3   4

Mark lazy on node [0, 2] with value = 10:
  tree[0,2] += 10 × 3 = 30 → tree[0,2] = 38
  lazy[0,2] = 10

When we later query [0, 1]:
  Push lazy from [0, 2] to children [0, 1] and [2, 2]
  Then query normally

After push:
        15
       /    \
     38      7      (lazy pushed: +10 to left subtree)
     / \    / \
   23  15  3   4   (each leaf got +10)
```

---

## Applications

### 1. Count Inversions

```python
def count_inversions(arr: list[int]) -> int:
    """Count inversions using Segment Tree."""
    sorted_arr = sorted(set(arr))
    rank = {v: i + 1 for i, v in enumerate(sorted_arr)}

    st = SegmentTree([0] * (len(sorted_arr) + 1), "sum")
    inversions = 0

    for num in reversed(arr):
        r = rank[num]
        inversions += st.query(0, r - 1)
        st.update(r, st.data[r] + 1)

    return inversions
```

### 2. Range Maximum Query

```python
st_max = SegmentTree([3, 1, 4, 1, 5, 9, 2, 6], "max")
print(st_max.query(0, 3))  # 4
print(st_max.query(4, 7))  # 9
```

---

## Complexity Analysis

| Operation | Time | Space |
|-----------|------|-------|
| Build | O(n) | O(4n) |
| Query | O(log n) | O(1) |
| Update (point) | O(log n) | O(1) |
| Update (range) with lazy | O(log n) | O(1) |
| Query with lazy | O(log n) | O(1) |

### Comparison with Alternatives

| Structure | Build | Point Update | Range Query | Range Update |
|-----------|-------|--------------|-------------|--------------|
| Array | O(1) | O(1) | O(n) | O(n) |
| Prefix Sum | O(n) | O(n) | O(1) | O(n) |
| Segment Tree | O(n) | O(log n) | O(log n) | O(log n) |
| Fenwick Tree | O(n log n) | O(log n) | O(log n) | O(log n) |

---

## Common Mistakes

1. **Tree size** — Always allocate 4× the array size
2. **Off-by-one errors** — Be careful with 0-indexed vs 1-indexed
3. **Identity element** — Use 0 for sum, inf for min, -inf for max
4. **Lazy propagation** — Always push before recursing into children

---

## Practice Problems

1. [Range Sum Query - Mutable (LeetCode 307)](https://leetcode.com/problems/range-sum-query-mutable/)
2. [Maximum Subarray Sum (LeetCode 53)](https://leetcode.com/problems/maximum-subarray/)
3. [Count of Smaller Numbers After Self (LeetCode 315)](https://leetcode.com/problems/count-of-smaller-numbers-after-self/)
4. [Reverse Pairs (LeetCode 493)](https://leetcode.com/problems/reverse-pairs/)

---

## Key Takeaways

1. Segment Tree enables O(log n) range queries and point updates
2. Build once, query/update many times
3. Supports any associative operation (sum, min, max, gcd, etc.)
4. Lazy Propagation extends to O(log n) range updates
5. Array-based implementation avoids pointer overhead
6. 4× array size is standard for the tree storage

---

*Next: [Fenwick-Tree.md](./Fenwick-Tree.md) for a simpler alternative to Segment Tree*
