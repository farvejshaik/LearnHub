# Disjoint Set (Union-Find)

> A data structure for tracking connected components with near-constant time operations.

**Phase:** 5 - Advanced DSA | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Fenwick-Tree.md) | [Next](./Problems.md)

---

## Table of Contents

1. [What is a Disjoint Set?](#what-is-a-disjoint-set)
2. [Basic Operations](#basic-operations)
3. [Union by Rank](#union-by-rank)
4. [Path Compression](#path-compression)
5. [Full Implementation](#full-implementation)
6. [Visual Walkthrough](#visual-walkthrough)
7. [Applications](#applications)
8. [Complexity Analysis](#complexity-analysis)

---

## What is a Disjoint Set?

> **Definition:** A Disjoint Set (also Union-Find) tracks elements partitioned into non-overlapping sets. It efficiently supports finding which set an element belongs to and merging two sets.

```
Disjoint Set Properties:

1. Each element belongs to exactly one set
2. Sets are identified by their representative (root)
3. Two sets are either identical or disjoint
4. Two core operations:
   - Find: Which set does element x belong to?
   - Union: Merge two sets into one
```

### Union-Find vs Other Approaches

```
Problem: Track connected components in a graph

Adjacency List + BFS/DFS:
  Connect two components: O(n)
  Check if connected:     O(n)
  Total for m operations: O(m × n)

Union-Find:
  Connect two components: O(α(n)) ≈ O(1)
  Check if connected:     O(α(n)) ≈ O(1)
  Total for m operations: O(m × α(n)) ≈ O(m)

α(n) = inverse Ackermann function (grows EXTREMELY slowly)
  For all practical inputs: α(n) ≤ 4
```

---

## Basic Operations

### Find with Path Compression

```python
def find(self, x: int) -> int:
    """
    Find the representative (root) of the set containing x.

    Uses path compression: makes every node point directly to root.

    Time: O(α(n)) amortized
    """
    if self.parent[x] != x:
        self.parent[x] = self.find(self.parent[x])
    return self.parent[x]
```

### Union

```python
def union(self, x: int, y: int) -> bool:
    """
    Merge the sets containing x and y.

    Uses union by rank: attach smaller tree under larger tree.

    Returns:
        True if merge happened, False if already connected

    Time: O(α(n)) amortized
    """
    root_x = self.find(x)
    root_y = self.find(y)

    if root_x == root_y:
        return False

    if self.rank[root_x] < self.rank[root_y]:
        self.parent[root_x] = root_y
    elif self.rank[root_x] > self.rank[root_y]:
        self.parent[root_y] = root_x
    else:
        self.parent[root_y] = root_x
        self.rank[root_x] += 1

    self.components -= 1
    return True
```

---

## Union by Rank

Without optimization, trees can become very tall, making find O(n).

```
Problem: Naive union (always attach to first root)

Union 1-2, 2-3, 3-4, 4-5:

1 → 2 → 3 → 4 → 5  (height = 5)

Find(1) requires 5 steps!

Solution: Union by rank (attach shorter tree under taller)
```

### How Union by Rank Works

```
Always attach the SHORTER tree under the TALLER tree.

Union(1, 2):
  Both rank 0 → attach one to other
  1 ← 2  (rank[1] becomes 1)

Union(2, 3):
  rank[1] = 1, rank[3] = 0
  Attach 3 under 1 (taller tree)
  1 ← 2 ← 3

Union(4, 5):
  Both rank 0 → attach one to other
  4 ← 5

Union(1, 4):
  rank[1] = 1, rank[4] = 1
  Same rank → attach one, increment rank
  1 ← 2 ← 3
  |
  4 ← 5
  rank[1] becomes 2

Height is now 3 instead of 5!
```

---

## Path Compression

Path compression flattens the tree structure during find operations.

```
Before path compression:
  1 ← 2 ← 3 ← 4 ← 5

find(5):
  5 → 4 → 3 → 2 → 1 (root)

After path compression:
  1 ← 2
    ← 3
    ← 4
    ← 5

All nodes point directly to root!
Next find(5): 5 → 1 (O(1))
```

### Path Compression Implementation

```python
def find(self, x: int) -> int:
    """Find root with path compression (recursive)."""
    if self.parent[x] != x:
        self.parent[x] = self.find(self.parent[x])
    return self.parent[x]


def find_iterative(self, x: int) -> int:
    """Find root with path compression (iterative)."""
    root = x
    while self.parent[root] != root:
        root = self.parent[root]

    while self.parent[x] != root:
        self.parent[x], x = root, self.parent[x]

    return root
```

---

## Full Implementation

```python
class DisjointSet:
    """
    Disjoint Set (Union-Find) with path compression and union by rank.

    Usage:
        ds = DisjointSet(7)
        ds.union(0, 1)
        ds.union(2, 3)
        ds.union(1, 3)
        print(ds.connected(0, 3))  # True
        print(ds.connected(0, 4))  # False
    """

    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.size = [1] * n
        self.components = n

    def find(self, x: int) -> int:
        """Find the root of the set containing x."""
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, x: int, y: int) -> bool:
        """Merge sets containing x and y."""
        root_x = self.find(x)
        root_y = self.find(y)

        if root_x == root_y:
            return False

        if self.rank[root_x] < self.rank[root_y]:
            root_x, root_y = root_y, root_x

        self.parent[root_y] = root_x
        self.size[root_x] += self.size[root_y]

        if self.rank[root_x] == self.rank[root_y]:
            self.rank[root_x] += 1

        self.components -= 1
        return True

    def connected(self, x: int, y: int) -> bool:
        """Check if x and y are in the same set."""
        return self.find(x) == self.find(y)

    def get_size(self, x: int) -> int:
        """Get the size of the set containing x."""
        return self.size[self.find(x)]

    def get_components(self) -> int:
        """Get the number of connected components."""
        return self.components

    def get_all_components(self) -> dict[int, list[int]]:
        """Get all connected components as a dictionary."""
        components: dict[int, list[int]] = {}
        for i in range(len(self.parent)):
            root = self.find(i)
            if root not in components:
                components[root] = []
            components[root].append(i)
        return components


# Usage
ds = DisjointSet(7)
print(ds.get_components())  # 7

ds.union(0, 1)
ds.union(2, 3)
ds.union(1, 3)
print(ds.connected(0, 3))  # True
print(ds.connected(0, 4))  # False
print(ds.get_components())  # 4

ds.union(4, 5)
ds.union(5, 6)
ds.union(3, 5)
print(ds.get_components())  # 1
print(ds.get_size(0))       # 7
```

---

## Visual Walkthrough

```
Start: 7 elements, 7 components
  {0} {1} {2} {3} {4} {5} {6}

union(0, 1): 6 components
  {0,1} {2} {3} {4} {5} {6}

union(2, 3): 5 components
  {0,1} {2,3} {4} {5} {6}

union(1, 3): 4 components
  {0,1,2,3} {4} {5} {6}

union(4, 5): 3 components
  {0,1,2,3} {4,5} {6}

union(5, 6): 2 components
  {0,1,2,3} {4,5,6}

union(3, 5): 1 component
  {0,1,2,3,4,5,6}
```

### Tree Structure with Optimizations

```
Without optimization:
  0 ← 1 ← 3 ← 2
         |
         5 ← 4
         |
         6
  Height = 5, find(6) takes 5 steps

With union by rank + path compression:
  find(6): 6 → 4 → 0 (3 steps instead of 6)
  After path compression, all nodes point to root
```

---

## Applications

### 1. Kruskal's Minimum Spanning Tree

```python
def kruskal_mst(
    n: int, edges: list[tuple[int, int, int]]
) -> list[tuple[int, int, int]]:
    """
    Find Minimum Spanning Tree using Kruskal's algorithm.

    Args:
        n: Number of vertices
        edges: List of (weight, u, v) tuples

    Returns:
        List of edges in MST

    Time: O(E log E)
    """
    sorted_edges = sorted(edges)
    ds = DisjointSet(n)
    mst: list[tuple[int, int, int]] = []

    for weight, u, v in sorted_edges:
        if ds.union(u, v):
            mst.append((weight, u, v))
            if len(mst) == n - 1:
                break

    return mst


# Usage
edges = [(1, 0, 1), (3, 0, 2), (2, 1, 2), (4, 1, 3), (5, 2, 3)]
mst = kruskal_mst(4, edges)
print(mst)  # [(1, 0, 1), (2, 1, 2), (4, 1, 3)]
```

### 2. Detect Cycle in Undirected Graph

```python
def has_cycle(n: int, edges: list[tuple[int, int]]) -> bool:
    """
    Detect if an undirected graph has a cycle.

    If both endpoints of an edge are already connected,
    adding that edge creates a cycle.
    """
    ds = DisjointSet(n)

    for u, v in edges:
        if ds.connected(u, v):
            return True
        ds.union(u, v)

    return False


# Usage
print(has_cycle(3, [(0, 1), (1, 2), (2, 0)]))  # True
print(has_cycle(4, [(0, 1), (1, 2), (2, 3)]))  # False
```

### 3. Number of Connected Components

```python
def count_components(n: int, edges: list[tuple[int, int]]) -> int:
    """Count connected components in an undirected graph."""
    ds = DisjointSet(n)
    for u, v in edges:
        ds.union(u, v)
    return ds.get_components()


# Usage
print(count_components(6, [(0, 1), (2, 3), (4, 5)]))  # 3
```

### 4. Account Merge (LeetCode 721)

```python
def accounts_merge(
    accounts: list[list[str]]
) -> list[list[str]]:
    """
    Merge accounts that share common emails.

    Time: O(n × k × α(n)) where k = avg emails per account
    """
    n = len(accounts)
    parent = list(range(n))
    rank = [0] * n

    def find(x: int) -> int:
        if parent[x] != x:
            parent[x] = find(parent[x])
        return parent[x]

    def union(x: int, y: int) -> bool:
        rx, ry = find(x), find(y)
        if rx == ry:
            return False
        if rank[rx] < rank[ry]:
            rx, ry = ry, rx
        parent[ry] = rx
        if rank[rx] == rank[ry]:
            rank[rx] += 1
        return True

    email_to_id: dict[str, int] = {}
    email_to_name: dict[str, str] = {}

    for i, account in enumerate(accounts):
        name = account[0]
        for email in account[1:]:
            if email in email_to_id:
                union(i, email_to_id[email])
            email_to_id[email] = i
            email_to_name[email] = name

    groups: dict[int, list[str]] = {}
    for email, acc_id in email_to_id.items():
        root = find(acc_id)
        if root not in groups:
            groups[root] = []
        groups[root].append(email)

    return [
        [email_to_name[emails[0]]] + sorted(emails)
        for emails in groups.values()
    ]
```

### 5. Redundant Connection (LeetCode 684)

```python
def find_redundant_connection(
    edges: list[list[int]]
) -> list[int]:
    """Find the edge that creates a cycle."""
    parent = list(range(len(edges) + 1))
    rank = [0] * (len(edges) + 1)

    def find(x: int) -> int:
        if parent[x] != x:
            parent[x] = find(parent[x])
        return parent[x]

    def union(x: int, y: int) -> bool:
        rx, ry = find(x), find(y)
        if rx == ry:
            return False
        if rank[rx] < rank[ry]:
            rx, ry = ry, rx
        parent[ry] = rx
        if rank[rx] == rank[ry]:
            rank[rx] += 1
        return True

    for u, v in edges:
        if not union(u, v):
            return [u, v]

    return []


# Usage
print(find_redundant_connection([[1, 2], [1, 3], [2, 3]]))  # [2, 3]
print(find_redundant_connection(
    [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]
))  # [1, 4]
```

---

## Complexity Analysis

| Operation | Time | Space |
|-----------|------|-------|
| Initialize | O(n) | O(n) |
| Find | O(α(n)) | O(1) |
| Union | O(α(n)) | O(1) |
| Connected | O(α(n)) | O(1) |
| Get all components | O(n × α(n)) | O(n) |

### Why α(n) is Essentially O(1)

```
The inverse Ackermann function α(n) grows EXTREMELY slowly:

α(1) = 1
α(2) = 1
α(4) = 2
α(16) = 3
α(65536) = 4
α(2^65536) = 5

For ANY practical value of n:
  α(n) ≤ 4

So effectively, all operations are O(1) amortized!
```

---

## Common Mistakes

1. **Forgetting path compression** — Without it, trees become chains
2. **Union without rank** — Can create unbalanced trees
3. **Index out of bounds** — Ensure elements are in range [0, n-1]
4. **Not checking same set** — In union, check if already connected
5. **Recursive depth** — Python default recursion limit is 1000; use iterative for large inputs

---

## Practice Problems

1. [Number of Provinces (LeetCode 547)](https://leetcode.com/problems/number-of-provinces/)
2. [Redundant Connection (LeetCode 684)](https://leetcode.com/problems/redundant-connection/)
3. [Accounts Merge (LeetCode 721)](https://leetcode.com/problems/accounts-merge/)
4. [Number of Islands II (LeetCode 305)](https://leetcode.com/problems/number-of-islands-ii/)
5. [Smallest String With Swaps (LeetCode 1202)](https://leetcode.com/problems/smallest-string-with-swaps/)

---

## Key Takeaways

1. Union-Find tracks dynamic connectivity with near-constant time operations
2. Union by rank keeps trees balanced
3. Path compression flattens trees during find
4. Combined, both optimizations give O(α(n)) ≈ O(1) per operation
5. Essential for Kruskal's MST, cycle detection, and component counting

---

*Next: [Problems.md](./Problems.md) to practice all advanced DSA concepts*
