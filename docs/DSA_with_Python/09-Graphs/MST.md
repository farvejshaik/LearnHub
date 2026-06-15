# Minimum Spanning Tree

> Connect all vertices with minimum total edge weight using Kruskal's and Prim's algorithms.

**Phase:** 3 - Trees & Graphs | **Time:** 3h

[Back to Index](../README.md) | [Previous: Shortest-Path](./Shortest-Path.md) | [Next: Topological-Sort](./Topological-Sort.md)

---

## Table of Contents

1. [What is a Minimum Spanning Tree?](#1-what-is-a-minimum-spanning-tree)
2. [Kruskal's Algorithm](#2-kruskals-algorithm)
3. [Disjoint Set (Union-Find)](#3-disjoint-set-union-find)
4. [Prim's Algorithm](#4-prims-algorithm)
5. [Python Implementation](#5-python-implementation)
6. [Comparison](#6-comparison)
7. [Applications](#7-applications)

---

## 1. What is a Minimum Spanning Tree?

A **Minimum Spanning Tree (MST)** of a weighted, connected, undirected graph is a subset of edges that:
1. Connects all vertices
2. Has no cycles
3. Has minimum total edge weight

```
Original Graph:                 MST (3 edges for 4 vertices):

    A ──1── B                     A ──1── B
    │  ╲    │                     │        │
    4    3   2                     4        2
    │     ╲ │                     │        │
    C ──5── D                     C        D
                                   └────────┘
                                     (C-D not in MST: would create cycle)

Total MST weight: 1 + 2 + 4 = 7
Properties: V=4 vertices, E=3 edges (V-1 edges)
```

### Key Properties

```
┌─────────────────────────────────────────────────────────────┐
│ MST Properties                                              │
├─────────────────────────────────────────────────────────────┤
│ • Always has exactly V-1 edges (for V vertices)             │
│ • Always a tree (connected, no cycles)                      │
│ • Total weight is minimum among all spanning trees          │
│ • If all edge weights are unique, MST is unique             │
│ • Any cycle formed by adding an edge to MST has              │
│   the heaviest edge on that cycle                           │
│ • Removing any edge disconnects the MST                     │
│ • Adding any edge creates exactly one cycle                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Kruskal's Algorithm

Greedy approach: Sort all edges by weight, add them one by one if they don't create a cycle.

```
Algorithm:
  1. Sort all edges by weight (ascending)
  2. Initialize empty MST
  3. For each edge (u, v, weight):
     a. If u and v are in different components:
        - Add edge to MST
        - Union the components
  4. Stop when MST has V-1 edges
```

### Step-by-Step

```
Graph:
    A ──4── B
    │  ╲    │
    1    3   2
    │     ╲ │
    C ──5── D

Edges sorted by weight:
  (A,C,1), (B,D,2), (A,D,3), (A,B,4), (C,D,5)

Step │ Edge    │ Action              │ MST Edges │ Weight
─────┼─────────┼─────────────────────┼───────────┼────────
  1  │ (A,C,1) │ A,C different comp  │ [(A,C)]   │ 1
  2  │ (B,D,2) │ B,D different comp  │ [(A,C),   │ 3
     │         │                     │  (B,D)]   │
  3  │ (A,D,3) │ A,D different comp  │ [(A,C),   │ 6
     │         │                     │  (B,D),   │
     │         │                     │  (A,D)]   │
  4  │ (A,B,4) │ A,B SAME comp!      │ (skip)    │ 6
     │         │ (A-D-B path exists) │           │
  5  │ (C,D,5) │ C,D SAME comp!      │ (skip)    │ 6
     │         │ (C-A-D path exists) │           │

MST: (A,C,1), (B,D,2), (A,D,3)  → Total weight = 6
```

---

## 3. Disjoint Set (Union-Find)

Kruskal's needs to efficiently check if two vertices are in the same component. Union-Find does this with near O(1) time.

### Operations

```
Find(x):   Find which component x belongs to
Union(x,y): Merge the components containing x and y

Optimizations:
  1. Path Compression: Make every node point directly to root
  2. Union by Rank: Attach smaller tree under larger tree
```

### ASCII Visualization

```
Before path compression:      After path compression:
  A → B → C → D                A → D
                               B → D
                               C → D
                               D → D

find(A) traverses A→B→C→D     find(A) traverses A→D (fast!)
Then compresses: A→D
```

### Implementation

```python
class UnionFind:
    """Disjoint set union with path compression and union by rank."""

    def __init__(self, n: int) -> None:
        self.parent: list[int] = list(range(n))
        self.rank: list[int] = [0] * n
        self.components: int = n

    def find(self, x: int) -> int:
        """Find root with path compression."""
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, x: int, y: int) -> bool:
        """Union by rank. Returns True if merged."""
        root_x = self.find(x)
        root_y = self.find(y)

        if root_x == root_y:
            return False  # Already connected

        # Union by rank
        if self.rank[root_x] < self.rank[root_y]:
            root_x, root_y = root_y, root_x

        self.parent[root_y] = root_x
        if self.rank[root_x] == self.rank[root_y]:
            self.rank[root_x] += 1

        self.components -= 1
        return True

    def connected(self, x: int, y: int) -> bool:
        """Check if x and y are in same component."""
        return self.find(x) == self.find(y)

    def get_components(self) -> int:
        """Return number of components."""
        return self.components
```

---

## 4. Prim's Algorithm

Greedy approach: Start from any vertex, always add the cheapest edge connecting a visited vertex to an unvisited vertex.

```
Algorithm:
  1. Start from any vertex (mark as visited)
  2. Add all edges from visited to unvisited to a min-heap
  3. Extract minimum edge from heap
  4. If it connects to an unvisited vertex:
     - Add edge to MST
     - Mark vertex as visited
     - Add its edges to heap
  5. Repeat until V-1 edges in MST
```

### Step-by-Step

```
Graph:
    A ──4── B
    │  ╲    │
    1    3   2
    │     ╲ │
    C ──5── D

Start at A:

Step │ Heap (weight, from, to)     │ Process │ MST Edges
─────┼─────────────────────────────┼─────────┼──────────
Init │ [(1,A,C), (4,A,B), (3,A,D)]│ -       │ []
  1  │ [(4,A,B), (3,A,D)]         │ (1,A,C) │ [(A,C)]
     │ + C's edges: (5,C,D)       │         │
     │ → [(3,A,D), (4,A,B), (5,C,D)]        │
  2  │ [(4,A,B), (5,C,D)]         │ (3,A,D) │ [(A,C),(A,D)]
     │ + D's edges: (2,B,D)       │         │
     │ → [(2,B,D), (4,A,B), (5,C,D)]        │
  3  │ [(4,A,B), (5,C,D)]         │ (2,B,D) │ [(A,C),(A,D),(B,D)]
     │ + B's edges: (4,A,B) visited          │
     │ → [(4,A,B), (5,C,D)] (all visited)   │
  4  │ [(5,C,D)]                   │ (skip)  │ done!

MST: (A,C,1), (A,D,3), (B,D,2)  → Total weight = 6
```

### Prim's with Min-Heap

```python
import heapq


def prim_mst(
    graph: dict[str, list[tuple[str, int]]], start: str
) -> list[tuple[str, str, int]]:
    """Prim's algorithm using min-heap."""
    mst: list[tuple[str, str, int]] = []
    visited: set[str] = {start}

    # Min-heap: (weight, from_vertex, to_vertex)
    heap: list[tuple[int, str, str]] = []

    for neighbor, weight in graph[start]:
        heapq.heappush(heap, (weight, start, neighbor))

    while heap and len(mst) < len(graph) - 1:
        weight, u, v = heapq.heappop(heap)

        if v in visited:
            continue

        visited.add(v)
        mst.append((u, v, weight))

        for neighbor, w in graph[v]:
            if neighbor not in visited:
                heapq.heappush(heap, (w, v, neighbor))

    return mst


# Example
graph: dict[str, list[tuple[str, int]]] = {
    "A": [("B", 4), ("C", 1), ("D", 3)],
    "B": [("A", 4), ("D", 2)],
    "C": [("A", 1), ("D", 5)],
    "D": [("A", 3), ("B", 2), ("C", 5)],
}

mst = prim_mst(graph, "A")
total_weight = sum(w for _, _, w in mst)
print(f"MST edges: {mst}")
print(f"Total weight: {total_weight}")
# MST edges: [('A', 'C', 1), ('A', 'D', 3), ('D', 'B', 2)]
# Total weight: 6
```

---

## 5. Python Implementation

### Kruskal's Algorithm

```python
def kruskal_mst(
    vertices: list[str],
    edges: list[tuple[str, str, int]],
) -> list[tuple[str, str, int]]:
    """Kruskal's algorithm for MST."""
    # Map vertex names to indices
    vertex_index = {v: i for i, v in enumerate(vertices)}
    n = len(vertices)

    # Sort edges by weight
    sorted_edges = sorted(edges, key=lambda e: e[2])

    uf = UnionFind(n)
    mst: list[tuple[str, str, int]] = []

    for u, v, weight in sorted_edges:
        i, j = vertex_index[u], vertex_index[v]

        if uf.union(i, j):
            mst.append((u, v, weight))

            if len(mst) == n - 1:
                break

    return mst


# Example
vertices = ["A", "B", "C", "D"]
edges = [
    ("A", "B", 4),
    ("A", "C", 1),
    ("A", "D", 3),
    ("B", "D", 2),
    ("C", "D", 5),
]

mst = kruskal_mst(vertices, edges)
total = sum(w for _, _, w in mst)
print(f"MST: {mst}")
print(f"Total: {total}")
# MST: [('A', 'C', 1), ('B', 'D', 2), ('A', 'D', 3)]
# Total: 6
```

### Kruskal's ASCII Walkthrough

```
Graph with 6 vertices:

    A ──4── B ──6── C
    │  ╲    │  ╲    │
    1    3   2    5  7
    │     ╲ │     ╲ │
    D ──8── E ──9── F

Edges sorted by weight:
  (A,D,1), (B,E,2), (A,E,3), (A,B,4), (C,E,5), (B,C,6),
  (C,F,7), (D,E,8), (E,F,9)

Step │ Edge    │ Find(u) Find(v) │ Union? │ MST Edges
─────┼─────────┼─────────────────┼────────┼──────────
  1  │ (A,D,1) │ A     D         │ Yes    │ [(A,D)]
  2  │ (B,E,2) │ B     E         │ Yes    │ [(A,D),(B,E)]
  3  │ (A,E,3) │ A     B         │ Yes    │ [(A,D),(B,E),(A,E)]
  4  │ (A,B,4) │ A     A         │ No!    │ (skip - cycle)
  5  │ (C,E,5) │ C     B         │ Yes    │ [...(C,E)]
  6  │ (B,C,6) │ B     B         │ No!    │ (skip - cycle)
  7  │ (C,F,7) │ B     F         │ Yes    │ [...(C,F)]

MST complete! (6 vertices, 5 edges)
MST: (A,D,1), (B,E,2), (A,E,3), (C,E,5), (C,F,7)
Total: 1 + 2 + 3 + 5 + 7 = 18
```

---

## 6. Comparison

```
┌────────────────────┬──────────────────────┬──────────────────────┐
│ Feature            │ Kruskal's            │ Prim's               │
├────────────────────┼──────────────────────┼──────────────────────┤
│ Approach           │ Edge-based           │ Vertex-based         │
│ Data structure     │ Union-Find           │ Min-heap             │
│ Time (sparse)      │ O(E log E)           │ O((V + E) log V)     │
│ Time (dense)       │ O(E log E)           │ O(V²) without heap   │
│ Space              │ O(V + E)             │ O(V)                 │
│ Best for           │ Sparse graphs        │ Dense graphs         │
│                    │ (few edges)          │ (many edges)         │
│ Edge processing    │ Sorted globally      │ Local minimum        │
│ Implementation     │ Slightly complex     │ Slightly simpler     │
└────────────────────┴──────────────────────┴──────────────────────┘
```

### When to Use Each

```
Use Kruskal's when:
  ✓ Graph is sparse (E ≈ V)
  ✓ Edge list is already available
  ✓ Need to process edges in sorted order anyway
  ✓ Parallel/distributed computing (edge sorting is parallelizable)

Use Prim's when:
  ✓ Graph is dense (E ≈ V²)
  ✓ Adjacency matrix representation
  ✓ Starting from a specific vertex
  ✓ Need to build MST incrementally

Both give the same MST weight (but possibly different edges if weights aren't unique).
```

---

## 7. Applications

### 1. Network Design

```python
def minimum_cost_to_connect(
    points: list[tuple[int, int]],
) -> int:
    """Connect all points with minimum total wire length (MST)."""
    n = len(points)
    edges: list[tuple[int, int, int]] = []

    # Generate all edges (complete graph)
    for i in range(n):
        for j in range(i + 1, n):
            x1, y1 = points[i]
            x2, y2 = points[j]
            dist = abs(x1 - x2) + abs(y1 - y2)  # Manhattan distance
            edges.append((i, j, dist))

    # Kruskal's
    edges.sort(key=lambda e: e[2])
    uf = UnionFind(n)
    total = 0

    for u, v, w in edges:
        if uf.union(u, v):
            total += w
            if uf.get_components() == 1:
                break

    return total


# Example
points = [(0, 0), (2, 2), (3, 10), (5, 2), (7, 0)]
print(minimum_cost_to_connect(points))
# Minimum total Manhattan distance to connect all points
```

### 2. Clustering (Kruskal's Variant)

```python
def max_clusters(
    points: list[tuple[int, int]], k: int
) -> list[list[int]]:
    """K-clustering using MST (cut the K-1 heaviest edges)."""
    n = len(points)
    edges: list[tuple[int, int, int]] = []

    for i in range(n):
        for j in range(i + 1, n):
            dist = abs(points[i][0] - points[j][0]) + abs(
                points[i][1] - points[j][1]
            )
            edges.append((i, j, dist))

    edges.sort(key=lambda e: e[2])
    uf = UnionFind(n)

    # Build MST, stop when k components remain
    for u, v, w in edges:
        if uf.union(u, v):
            if uf.get_components() == k:
                break

    # Collect clusters
    clusters: dict[int, list[int]] = {}
    for i in range(n):
        root = uf.find(i)
        if root not in clusters:
            clusters[root] = []
        clusters[root].append(i)

    return list(clusters.values())


# Example: 5 points, 2 clusters
points = [(0, 0), (1, 1), (5, 5), (6, 6), (10, 10)]
clusters = max_clusters(points, 2)
print(clusters)
# [[0, 1], [2, 3, 4]]  (two clusters based on distance)
```

### 3. Minimum Cost to Connect All Cities

```python
def minimum_cost(
    n: int, connections: list[list[int]]
) -> int:
    """Connect all cities with minimum cost (MST)."""
    edges = [(c[2], c[0] - 1, c[1] - 1) for c in connections]
    edges.sort()

    uf = UnionFind(n)
    total = 0

    for weight, u, v in edges:
        if uf.union(u, v):
            total += weight
            if uf.get_components() == 1:
                return total

    return -1  # Cannot connect all cities
```

---

## Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│ MST Summary                                                 │
├─────────────────────────────────────────────────────────────┤
│ Definition: Connect all V vertices with V-1 edges,          │
│             minimum total weight, no cycles                 │
│                                                             │
│ Kruskal's:  Sort edges, greedily add if no cycle           │
│             Time: O(E log E)  Space: O(V + E)              │
│             Best for: Sparse graphs                         │
│                                                             │
│ Prim's:     Grow tree from a vertex, always add cheapest   │
│             Time: O((V+E) log V)  Space: O(V)              │
│             Best for: Dense graphs                          │
│                                                             │
│ Key data structure: Union-Find (for Kruskal's)              │
│                     Min-Heap (for Prim's)                   │
└─────────────────────────────────────────────────────────────┘
```

```
MST vs Shortest Path:

MST:                        Shortest Path:
  Connect ALL vertices         Find path between TWO vertices
  Minimize TOTAL weight        Minimize PATH weight
  Uses ALL vertices            May not use all vertices
  V-1 edges                    Any number of edges
  
Example:
  A ──1── B                   A ──1── B
  │       │                   │       │
  10      1                   10      1
  │       │                   │       │
  C ──1── D                   C ──1── D

  MST: A-B, B-D, C-D (3=3)   Shortest A→D: A→B→D (2)
  Shortest path A→C: A→B→D→C (3)
```

---

**Next: [Topological Sort](./Topological-Sort.md) →**
