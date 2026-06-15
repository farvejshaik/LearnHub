# Fenwick Tree (Binary Indexed Tree)

> A space-efficient structure for prefix sum queries and point updates.

**Phase:** 5 - Advanced DSA | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Segment-Tree.md) | [Next](./Disjoint-Set.md)

---

## Table of Contents

1. [What is a Fenwick Tree?](#what-is-a-fenwick-tree)
2. [Why Fenwick Tree Over Segment Tree?](#why-fenwick-tree-over-segment-tree)
3. [Binary Representation](#binary-representation)
4. [The BIT Trick](#the-bit-trick)
5. [Build Operation](#build-operation)
6. [Update Operation](#update-operation)
7. [Prefix Sum Query](#prefix-sum-query)
8. [Range Query](#range-query)
9. [Full Implementation](#full-implementation)
10. [Applications](#applications)
11. [Complexity Analysis](#complexity-analysis)

---

## What is a Fenwick Tree?

> **Definition:** A Fenwick Tree (also Binary Indexed Tree or BIT) efficiently supports prefix sum queries and point updates using binary representation of indices.

```
Fenwick Tree Properties:

1. Array-based (no pointers)
2. Uses binary representation of indices
3. Each node stores partial sums
4. O(log n) for both update and query
5. Much simpler to code than Segment Tree
6. Less memory than Segment Tree (n vs 4n)
```

---

## Why Fenwick Tree Over Segment Tree?

```
Feature              Fenwick Tree    Segment Tree
──────────────────────────────────────────────────
Code complexity      Simple          Moderate
Memory               O(n)            O(4n)
Constant factor      Small           Larger
Ease of implementation  ★★★★★        ★★★

Use Fenwick Tree when:
  ✓ Point updates + prefix sum queries
  ✓ Simple, fast implementation needed
  ✓ Memory is a concern

Use Segment Tree when:
  ✓ Range updates + range queries
  ✓ Need min/max AND sum together
```

---

## Binary Representation

The magic comes from binary representation of indices.

```
Index (decimal)    Binary    LowBit    Range stored
──────────────────────────────────────────────────
    1              0001      1         [1, 1]
    2              0010      2         [1, 2]
    3              0011      1         [3, 3]
    4              0100      4         [1, 4]
    5              0101      1         [5, 5]
    6              0110      2         [5, 6]
    7              0111      1         [7, 7]
    8              1000      8         [1, 8]

LowBit(i) = i & (-i)  ← lowest set bit
```

---

## The BIT Trick

```python
def lowbit(x: int) -> int:
    """
    Get the lowest set bit of x.

    Uses two's complement: -x = ~x + 1
    x & (-x) isolates the lowest set bit.

    Examples:
        lowbit(6)  = 0b110 & 0b010 = 0b010 = 2
        lowbit(12) = 0b1100 & 0b0100 = 0b0100 = 4
    """
    return x & (-x)
```

```
Visualizing lowbit:

x = 12 (binary: 1100)
-x = -12 (two's complement: ...11110100)
x & (-x) = 0100 = 4

    x:     1100
   -x:     ...11110100
   AND:    00000100 = 4
```

---

## Build Operation

```python
class FenwickTree:
    """
    Fenwick Tree (Binary Indexed Tree) for prefix sums.

    Supports point update and prefix sum query in O(log n).
    """

    def __init__(self, data: list[int]) -> None:
        self.n = len(data)
        self.tree = [0] * (self.n + 1)  # 1-indexed

        for i, val in enumerate(data):
            self._add(i + 1, val)  # 1-indexed

    def _add(self, index: int, delta: int) -> None:
        """Add delta to tree[index] (1-indexed)."""
        while index <= self.n:
            self.tree[index] += delta
            index += index & (-index)
```

### Bottom-Up Build (O(n))

```python
@classmethod
def from_array(cls, data: list[int]) -> "FenwickTree":
    """Build Fenwick Tree in O(n) using bottom-up approach."""
    ft = cls.__new__(cls)
    ft.n = len(data)
    ft.tree = [0] * (ft.n + 1)

    for i in range(ft.n):
        ft.tree[i + 1] = data[i]

    for i in range(1, ft.n + 1):
        parent = i + (i & (-i))
        if parent <= ft.n:
            ft.tree[parent] += ft.tree[i]

    return ft
```

### Build Walkthrough

```
Array: [2, 1, 5, 3, 4]

Step 1: Copy to tree (1-indexed)
  tree: [_, 2, 1, 5, 3, 4]

Step 2: Bottom-up build
  i=1: parent = 2, tree[2] += tree[1] → tree[2] = 3
  i=2: parent = 4, tree[4] += tree[2] → tree[4] = 6
  i=3: parent = 4, tree[4] += tree[3] → tree[4] = 11
  i=4: parent = 8, 8 > 5 → skip
  i=5: parent = 6, 6 > 5 → skip

Final tree:
  tree: [_, 2, 3, 5, 11, 4]
```

---

## Update Operation

```python
def update(self, index: int, delta: int) -> None:
    """
    Add delta to arr[index].

    Time: O(log n)
    """
    i = index + 1  # Convert to 1-indexed
    while i <= self.n:
        self.tree[i] += delta
        i += i & (-i)  # Move to parent
```

### Update Walkthrough

```
Update index 2 by +3 (arr[2] goes from 5 to 8):

Start at i = 3 (1-indexed for index 2)

Step 1: tree[3] += 3 → tree[3] = 8
        i = 3 + lowbit(3) = 4

Step 2: tree[4] += 3 → tree[4] = 14
        i = 4 + lowbit(4) = 8

Step 3: 8 > 5, stop.

Before: tree = [_, 2, 3, 5, 11, 4]
After:  tree = [_, 2, 3, 8, 14, 4]
```

---

## Prefix Sum Query

```python
def query(self, index: int) -> int:
    """
    Get prefix sum arr[0..index].

    Time: O(log n)
    """
    result = 0
    i = index + 1  # Convert to 1-indexed

    while i > 0:
        result += self.tree[i]
        i -= i & (-i)  # Move to previous range

    return result
```

### Prefix Sum Walkthrough

```
Query prefix sum up to index 3:

Start at i = 4 (1-indexed for index 3)

Step 1: result += tree[4] = 14
        i = 4 - lowbit(4) = 0

Step 2: i = 0, stop.

Result: 14
Verify: 2 + 1 + 8 + 3 = 14 ✓

How the binary trick works for index 7 (111):
  7 → 6 → 4 → 0
  tree[7] + tree[6] + tree[4]
  Each step removes one trailing 1 from binary.
```

---

## Range Query

```python
def range_sum(self, left: int, right: int) -> int:
    """
    Get sum of arr[left..right] (inclusive).

    Uses inclusion-exclusion: sum(l, r) = prefix(r) - prefix(l-1)

    Time: O(log n)
    """
    if left > right:
        return 0

    result = self.query(right)
    if left > 0:
        result -= self.query(left - 1)

    return result
```

---

## Full Implementation

```python
class FenwickTree:
    """
    Fenwick Tree (Binary Indexed Tree) for prefix sums.

    Usage:
        ft = FenwickTree([2, 1, 5, 3, 4])
        print(ft.query(3))       # 11
        print(ft.range_sum(1, 3)) # 9
        ft.update(2, 3)
        print(ft.range_sum(1, 3)) # 12
    """

    def __init__(self, data: list[int]) -> None:
        self.n = len(data)
        self.tree = [0] * (self.n + 1)

        for i, val in enumerate(data):
            self._add(i + 1, val)

    def _add(self, index: int, delta: int) -> None:
        while index <= self.n:
            self.tree[index] += delta
            index += index & (-index)

    def update(self, index: int, delta: int) -> None:
        """Add delta to arr[index]."""
        self._add(index + 1, delta)

    def query(self, index: int) -> int:
        """Get prefix sum arr[0..index]."""
        result = 0
        i = index + 1
        while i > 0:
            result += self.tree[i]
            i -= i & (-i)
        return result

    def range_sum(self, left: int, right: int) -> int:
        """Get sum of arr[left..right]."""
        if left > right:
            return 0
        result = self.query(right)
        if left > 0:
            result -= self.query(left - 1)
        return result

    def __repr__(self) -> str:
        result = [self.range_sum(i, i) for i in range(self.n)]
        return f"FenwickTree({result})"


# Usage
ft = FenwickTree([2, 1, 5, 3, 4])
print(ft.query(3))        # 11
print(ft.range_sum(1, 3)) # 9
ft.update(2, 3)
print(ft.range_sum(1, 3)) # 12
print(ft)                 # FenwickTree([2, 1, 8, 3, 4])
```

---

## Applications

### 1. Count Inversions

```python
def count_inversions(arr: list[int]) -> int:
    """Count inversions in array using Fenwick Tree."""
    if not arr:
        return 0

    sorted_arr = sorted(set(arr))
    rank = {v: i + 1 for i, v in enumerate(sorted_arr)}

    ft = FenwickTree([0] * len(sorted_arr))
    inversions = 0

    for num in reversed(arr):
        r = rank[num]
        inversions += ft.query(r - 1)
        ft.update(r, 1)

    return inversions


# Usage
print(count_inversions([2, 4, 3, 1]))  # 4
```

### 2. Count of Smaller Numbers After Self

```python
def count_smaller(nums: list[int]) -> list[int]:
    """Count smaller elements to the right of each element."""
    if not nums:
        return []

    sorted_nums = sorted(set(nums))
    rank = {v: i + 1 for i, v in enumerate(sorted_nums)}

    tree = [0] * (len(sorted_nums) + 2)
    n = len(tree)
    result = [0] * len(nums)

    def update(i: int) -> None:
        while i < n:
            tree[i] += 1
            i += i & (-i)

    def query(i: int) -> int:
        s = 0
        while i > 0:
            s += tree[i]
            i -= i & (-i)
        return s

    for i in range(len(nums) - 1, -1, -1):
        r = rank[nums[i]]
        result[i] = query(r - 1)
        update(r)

    return result


# Usage
print(count_smaller([5, 2, 6, 1]))  # [2, 1, 1, 0]
```

### 3. 2D Fenwick Tree

```python
class FenwickTree2D:
    """2D Fenwick Tree for 2D range sum queries."""

    def __init__(self, matrix: list[list[int]]) -> None:
        self.rows = len(matrix)
        self.cols = len(matrix[0]) if matrix else 0
        self.tree = [
            [0] * (self.cols + 1) for _ in range(self.rows + 1)
        ]

        for r in range(self.rows):
            for c in range(self.cols):
                self._add(r + 1, c + 1, matrix[r][c])

    def _add(self, r: int, c: int, delta: int) -> None:
        i = r
        while i <= self.rows:
            j = c
            while j <= self.cols:
                self.tree[i][j] += delta
                j += j & (-j)
            i += i & (-i)

    def _query(self, r: int, c: int) -> int:
        result = 0
        i = r
        while i > 0:
            j = c
            while j > 0:
                result += self.tree[i][j]
                j -= j & (-j)
            i -= i & (-i)
        return result

    def range_sum(self, r1: int, c1: int, r2: int, c2: int) -> int:
        """Get sum of rectangle from (r1, c1) to (r2, c2)."""
        return (
            self._query(r2 + 1, c2 + 1)
            - self._query(r1, c2 + 1)
            - self._query(r2 + 1, c1)
            + self._query(r1, c1)
        )


# Usage
matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
ft2d = FenwickTree2D(matrix)
print(ft2d.range_sum(0, 0, 1, 1))  # 12
print(ft2d.range_sum(1, 1, 2, 2))  # 28
```

---

## Complexity Analysis

| Operation | Time | Space |
|-----------|------|-------|
| Build (individual updates) | O(n log n) | O(n) |
| Build (bottom-up) | O(n) | O(n) |
| Update | O(log n) | O(1) |
| Prefix Sum Query | O(log n) | O(1) |
| Range Sum Query | O(log n) | O(1) |
| 2D Update | O(log n × log m) | O(1) |
| 2D Range Query | O(log n × log m) | O(1) |

---

## Common Mistakes

1. **Indexing confusion** — BIT uses 1-indexed internally; always convert
2. **LowBit calculation** — `x & (-x)` not `x & (x - 1)`
3. **Tree size** — Allocate `n + 1` not `n`
4. **Initial build** — O(n) bottom-up is faster than n × O(log n) updates

---

## Practice Problems

1. [Range Sum Query - Mutable (LeetCode 307)](https://leetcode.com/problems/range-sum-query-mutable/)
2. [Count of Smaller Numbers After Self (LeetCode 315)](https://leetcode.com/problems/count-of-smaller-numbers-after-self/)
3. [Reverse Pairs (LeetCode 493)](https://leetcode.com/problems/reverse-pairs/)
4. [Count Inversions](https://practice.geeksforgeeks.org/problems/inversion-of-array-1587115620/1)

---

## Key Takeaways

1. Fenwick Tree uses binary representation for efficient prefix sums
2. `lowbit(x) = x & (-x)` determines the range each node covers
3. Update propagates upward by adding lowbit
4. Query collects downward by subtracting lowbit
5. Simpler and more memory-efficient than Segment Tree for prefix sums
6. 1-indexed internally; always convert from 0-indexed input

---

*Next: [Disjoint-Set.md](./Disjoint-Set.md) for dynamic connectivity*
