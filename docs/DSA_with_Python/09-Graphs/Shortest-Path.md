# Shortest-Path Algorithms

> Find the shortest path between vertices using Dijkstra's, Bellman-Ford, and Floyd-Warshall. Each algorithm handles different graph types and constraints.

**Phase:** 3 - Trees & Graphs | **Time:** 4h

[Back to Index](../README.md) | [Previous: DFS](./DFS.md) | [Next: MST](./MST.md)

---

## Table of Contents

1. [Which Algorithm to Use](#1-which-algorithm-to-use)
2. [Dijkstra's Algorithm](#2-dijkstras-algorithm)
3. [Bellman-Ford Algorithm](#3-bellman-ford-algorithm)
4. [Floyd-Warshall Algorithm](#4-floyd-warshall-algorithm)
5. [Comparison](#5-comparison)
6. [Common Patterns](#6-common-patterns)

---

## 1. Which Algorithm to Use

```
┌─────────────────────────────┬──────────────────┬────────────────────────┐
│ Scenario                    │ Algorithm        │ Why                    │
├─────────────────────────────┼──────────────────┼────────────────────────┤
│ Single source, no negatives │ Dijkstra's       │ Fastest: O((V+E) logV) │
│ Single source,负 weights    │ Bellman-Ford     │ Handles negatives      │
│ Detect negative cycles      │ Bellman-Ford     │ Can detect them        │
│ All pairs shortest path     │ Floyd-Warshall   │ Simple: O(V³)          │
│ Dense graph, all pairs      │ Floyd-Warshall   │ O(V³) fine for dense   │
│ Sparse graph, single source │ Dijkstra's       │ Most efficient         │
└─────────────────────────────┴──────────────────┴────────────────────────┘
```

---

## 2. Dijkstra's Algorithm

Finds the shortest path from a **single source** to all other vertices in a graph with **non-negative edge weights**.

### Concept

```
Greedy approach: Always process the unvisited vertex with smallest distance.

Graph:
    A ──1── B
    │       │
    4       2
    │       │
    C ──1── D

Start at A:

Step │ Unvisited Distances    │ Process │ Update
─────┼────────────────────────┼─────────┼────────
Init │ A=0, B=∞, C=∞, D=∞    │ -       │ -
  1  │ A=0, B=1, C=4, D=∞    │ A (0)   │ B=1, C=4
  2  │ B=1, C=4, D=3         │ B (1)   │ D=3
  3  │ C=4, D=3              │ D (3)   │ C=min(4,3+1)=4
  4  │ C=4                   │ C (4)   │ -

Final: A=0, B=1, C=4, D=3
```

### Priority Queue Implementation

```python
import heapq
from collections import defaultdict

Weight: int


def dijkstra(
    graph: dict[str, list[tuple[str, int]]], start: str
) -> dict[str, int]:
    """Dijkstra's algorithm using min-heap."""
    distances: dict[str, int] = defaultdict(lambda: float("inf"))
    distances[start] = 0
    previous: dict[str, str | None] = {start: None}

    # Min-heap: (distance, vertex)
    heap: list[tuple[int, str]] = [(0, start)]
    visited: set[str] = set()

    while heap:
        current_dist, vertex = heapq.heappop(heap)

        if vertex in visited:
            continue
        visited.add(vertex)

        for neighbor, weight in graph[vertex]:
            if neighbor not in visited:
                new_dist = current_dist + weight
                if new_dist < distances[neighbor]:
                    distances[neighbor] = new_dist
                    previous[neighbor] = vertex
                    heapq.heappush(heap, (new_dist, neighbor))

    return dict(distances)


def reconstruct_path(
    previous: dict[str, str | None], start: str, end: str
) -> list[str]:
    """Reconstruct shortest path from previous pointers."""
    path: list[str] = []
    current: str | None = end

    while current is not None:
        path.append(current)
        current = previous.get(current)

    path.reverse()
    return path if path[0] == start else []


# Example
graph: dict[str, list[tuple[str, int]]] = {
    "A": [("B", 1), ("C", 4)],
    "B": [("A", 1), ("D", 2)],
    "C": [("A", 4), ("D", 1)],
    "D": [("B", 2), ("C", 1)],
}

distances = dijkstra(graph, "A")
print(distances)
# {'A': 0, 'B': 1, 'C': 4, 'D': 3}
```

### ASCII Walkthrough

```
Graph:
    A ──1── B
    │       │
    4       2
    │       │
    C ──1── D

Dijkstra from A:

Step 1: Process A (dist=0)
        Update: B=1, C=4
        
    Distances: A=0*, B=1, C=4, D=∞
    
Step 2: Process B (dist=1) ← smallest unvisited
        Update: D=3
        
    Distances: A=0*, B=1*, C=4, D=3
    
Step 3: Process D (dist=3) ← smallest unvisited
        Update: C=min(4, 3+1)=4 (no change)
        
    Distances: A=0*, B=1*, C=4, D=3*
    
Step 4: Process C (dist=4) ← smallest unvisited
        No updates
        
    Distances: A=0*, B=1*, C=4*, D=3*

* = processed

Final shortest distances from A:
  A: 0
  B: 1 (path: A→B)
  C: 4 (path: A→B→D→C or A→C)
  D: 3 (path: A→B→D)
```

### Why Min-Heap?

```
Without heap (linear scan):     With heap:
  Find min: O(V) each time        Find min: O(log V) each time
  Total: O(V²)                    Total: O((V + E) log V)

For sparse graphs (E ≈ V):
  Without heap: O(V²)
  With heap:    O(V log V)  ← Much better!

For dense graphs (E ≈ V²):
  Without heap: O(V²)
  With heap:    O(V² log V)  ← Slightly worse due to heap overhead
```

---

## 3. Bellman-Ford Algorithm

Finds shortest paths from a single source, even with **negative edge weights**. Can also detect **negative cycles**.

### Concept

```
Relax all edges V-1 times.
If any edge can still be relaxed after V-1 iterations → negative cycle.

Why V-1 iterations?
  Shortest path has at most V-1 edges.
  Each iteration guarantees shortest paths with at most i edges.
```

### Step-by-Step

```
Graph with negative edge:
    A ──4── B
    │       │
    5      -3
    │       │
    C ──2── D

Bellman-Ford from A:

Iteration 0 (init):
  dist: A=0, B=∞, C=∞, D=∞

Iteration 1 (relax all edges):
  A→B: dist[B] = min(∞, 0+4) = 4
  A→C: dist[C] = min(∞, 0+5) = 5
  B→D: dist[D] = min(∞, 4+(-3)) = 1
  C→D: dist[D] = min(1, 5+2) = 1 (no change)
  
  dist: A=0, B=4, C=5, D=1

Iteration 2 (relax all edges):
  A→B: 4 ≤ 0+4 (no change)
  A→C: 5 ≤ 0+5 (no change)
  B→D: 1 ≤ 4+(-3) (no change)
  C→D: 1 ≤ 5+2 (no change)
  
  No changes → DONE

Final: A=0, B=4, C=5, D=1
```

### Implementation

```python
def bellman_ford(
    vertices: list[str],
    edges: list[tuple[str, str, int]],
    start: str,
) -> dict[str, int] | None:
    """Bellman-Ford algorithm. Returns None if negative cycle exists."""
    distances: dict[str, int] = {v: float("inf") for v in vertices}
    distances[start] = 0
    previous: dict[str, str | None] = {v: None for v in vertices}

    # Relax edges V-1 times
    for _ in range(len(vertices) - 1):
        updated = False
        for u, v, w in edges:
            if distances[u] + w < distances[v]:
                distances[v] = distances[u] + w
                previous[v] = u
                updated = True

        if not updated:
            break  # Early termination

    # Check for negative cycles
    for u, v, w in edges:
        if distances[u] + w < distances[v]:
            return None  # Negative cycle detected

    return distances


# Example
vertices = ["A", "B", "C", "D"]
edges = [
    ("A", "B", 4),
    ("A", "C", 5),
    ("B", "D", -3),
    ("C", "D", 2),
]

result = bellman_ford(vertices, edges, "A")
print(result)
# {'A': 0, 'B': 4, 'C': 5, 'D': 1}
```

### Negative Cycle Detection

```python
def has_negative_cycle(
    vertices: list[str], edges: list[tuple[str, str, int]], start: str
) -> bool:
    """Check if graph has a negative cycle reachable from start."""
    distances = {v: float("inf") for v in vertices}
    distances[start] = 0

    for _ in range(len(vertices) - 1):
        for u, v, w in edges:
            if distances[u] + w < distances[v]:
                distances[v] = distances[u] + w

    # If we can still relax, there's a negative cycle
    for u, v, w in edges:
        if distances[u] + w < distances[v]:
            return True

    return False


# Example: Negative cycle
vertices = ["A", "B", "C"]
edges = [
    ("A", "B", 1),
    ("B", "C", -1),
    ("C", "A", -1),  # A→B→C→A = -1 (negative cycle!)
]

print(has_negative_cycle(vertices, edges, "A"))  # True
```

---

## 4. Floyd-Warshall Algorithm

Finds **all-pairs shortest paths** in O(V³). Works with negative weights (but not negative cycles).

### Concept

```
For each intermediate vertex k:
  For each pair (i, j):
    dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])

Key insight: Consider all possible paths through all vertices.
```

### Step-by-Step

```
Graph:
    A ──3── B
    │       │
    7       1
    │       │
    C ──2── D

Initial distance matrix:
     A    B    C    D
A  [  0    3    7    ∞ ]
B  [  3    0    ∞    1 ]
C  [  7    ∞    0    2 ]
D  [  ∞    1    2    0 ]

After k=A (consider paths through A):
  B→C: min(∞, 3+7) = 10
  C→B: min(∞, 7+3) = 10
  B→D: min(1, 3+∞) = 1 (no change)
  D→B: min(1, ∞+3) = 1 (no change)

After k=B (consider paths through B):
  A→D: min(∞, 3+1) = 4
  D→A: min(∞, 1+3) = 4
  A→C: min(7, 3+10) = 7 (no change)
  C→A: min(7, 10+3) = 7 (no change)
  C→D: min(2, 10+1) = 2 (no change)
  D→C: min(2, 1+10) = 2 (no change)

After k=C (consider paths through C):
  A→D: min(4, 7+2) = 4 (no change)
  D→A: min(4, 2+7) = 4 (no change)
  B→A: min(3, ∞+7) = 3 (no change)
  A→B: min(3, 7+10) = 3 (no change)

After k=D (consider paths through D):
  A→B: min(3, 4+1) = 3 (no change)
  B→A: min(3, 1+4) = 3 (no change)
  A→C: min(7, 4+2) = 6 ✓
  C→A: min(7, 2+4) = 6 ✓
  B→C: min(10, 1+2) = 3 ✓
  C→B: min(10, 2+1) = 3 ✓

Final distance matrix:
     A    B    C    D
A  [  0    3    6    4 ]
B  [  3    0    3    1 ]
C  [  6    3    0    2 ]
D  [  4    1    2    0 ]
```

### Implementation

```python
def floyd_warshall(
    vertices: list[str], edges: list[tuple[str, str, int]]
) -> dict[tuple[str, str], int]:
    """Floyd-Warshall all-pairs shortest paths."""
    n = len(vertices)
    index = {v: i for i, v in enumerate(vertices)}
    INF = float("inf")

    # Initialize distance matrix
    dist = [[INF] * n for _ in range(n)]
    for i in range(n):
        dist[i][i] = 0

    for u, v, w in edges:
        dist[index[u]][index[v]] = w

    # Floyd-Warshall: consider each vertex as intermediate
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]

    # Convert to dictionary
    result: dict[tuple[str, str], int] = {}
    for i, u in enumerate(vertices):
        for j, v in enumerate(vertices):
            if dist[i][j] != INF:
                result[(u, v)] = dist[i][j]

    return result


# Example
vertices = ["A", "B", "C", "D"]
edges = [
    ("A", "B", 3),
    ("A", "C", 7),
    ("B", "D", 1),
    ("C", "D", 2),
]

result = floyd_warshall(vertices, edges)
print(result)
# {('A','A'): 0, ('A','B'): 3, ('A','C'): 6, ('A','D'): 4,
#  ('B','A'): 3, ('B','B'): 0, ('B','C'): 3, ('B','D'): 1, ...}
```

### With Path Reconstruction

```python
def floyd_warshall_with_path(
    vertices: list[str], edges: list[tuple[str, str, int]]
) -> tuple[dict[tuple[str, str], int], dict[tuple[str, str], str | None]]:
    """Floyd-Warshall with path reconstruction."""
    n = len(vertices)
    index = {v: i for i, v in enumerate(vertices)}
    INF = float("inf")

    dist = [[INF] * n for _ in range(n)]
    next_vertex = [[None] * n for _ in range(n)]

    for i in range(n):
        dist[i][i] = 0

    for u, v, w in edges:
        i, j = index[u], index[v]
        dist[i][j] = w
        next_vertex[i][j] = v

    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
                    next_vertex[i][j] = next_vertex[i][k]

    def get_path(u: str, v: str) -> list[str]:
        i, j = index[u], index[v]
        if next_vertex[i][j] is None:
            return [] if u != v else [u]

        path = [u]
        while u != v:
            u = next_vertex[index[u]][index[j]]
            if u is None:
                return []
            path.append(u)
        return path

    distances = {}
    paths = {}
    for i, u in enumerate(vertices):
        for j, v in enumerate(vertices):
            if dist[i][j] != INF:
                distances[(u, v)] = dist[i][j]
                paths[(u, v)] = get_path(u, v)

    return distances, paths
```

---

## 5. Comparison

```
┌──────────────────┬──────────────┬──────────────┬──────────────┐
│ Feature          │ Dijkstra's   │ Bellman-Ford │ Floyd-       │
│                  │              │              │ Warshall     │
├──────────────────┼──────────────┼──────────────┼──────────────┤
│ Type             │ Single src   │ Single src   │ All pairs    │
│ Negative weights │ ✗ No         │ ✓ Yes        │ ✓ Yes        │
│ Negative cycle   │ ✗ No         │ ✓ Detects    │ ✗ No         │
│ Time             │ O((V+E)logV) │ O(V × E)     │ O(V³)        │
│ Space            │ O(V)         │ O(V)         │ O(V²)        │
│ Dense graphs     │ Good         │ OK           │ Best         │
│ Sparse graphs    │ Best         │ OK           │ OK           │
│ Implementation   │ Medium       │ Simple       │ Simple       │
└──────────────────┴──────────────┴──────────────┴──────────────┘
```

### When to Use Each

```
Dijkstra's:
  ✓ Non-negative weights
  ✓ Single source to all destinations
  ✓ Sparse graphs (E ≈ V)
  ✓ GPS navigation, network routing

Bellman-Ford:
  ✓ Negative edge weights
  ✓ Need to detect negative cycles
  ✓ Currency arbitrage detection
  ✓ Fewer edges than V² (otherwise use Floyd)

Floyd-Warshall:
  ✓ All-pairs shortest paths needed
  ✓ Dense graphs (E ≈ V²)
  ✓ V ≤ 500 (V³ must be feasible)
  ✓ Simple implementation
  ✓ Transitive closure
```

---

## 6. Common Patterns

### Pattern 1: Path Reconstruction

```python
def dijkstra_with_path(
    graph: dict[str, list[tuple[str, int]]], start: str
) -> tuple[dict[str, int], dict[str, str | None]]:
    """Dijkstra's with path reconstruction."""
    import heapq
    from collections import defaultdict

    distances = defaultdict(lambda: float("inf"))
    distances[start] = 0
    previous: dict[str, str | None] = {start: None}

    heap: list[tuple[int, str]] = [(0, start)]
    visited: set[str] = set()

    while heap:
        dist, vertex = heapq.heappop(heap)

        if vertex in visited:
            continue
        visited.add(vertex)

        for neighbor, weight in graph[vertex]:
            if neighbor not in visited:
                new_dist = dist + weight
                if new_dist < distances[neighbor]:
                    distances[neighbor] = new_dist
                    previous[neighbor] = vertex
                    heapq.heappush(heap, (new_dist, neighbor))

    return dict(distances), previous


def get_path(
    previous: dict[str, str | None], end: str
) -> list[str]:
    """Reconstruct path from previous pointers."""
    path: list[str] = []
    current: str | None = end

    while current is not None:
        path.append(current)
        current = previous.get(current)

    return path[::-1]
```

### Pattern 2: Shortest Path with Constraints

```python
import heapq


def shortest_path_with_constraint(
    graph: dict[str, list[tuple[str, int, str]]],  # (neighbor, weight, type)
    start: str,
    end: str,
    allowed_type: str,
) -> int:
    """Shortest path only using edges of allowed_type."""
    distances = {start: 0}
    heap: list[tuple[int, str]] = [(0, start)]
    visited: set[str] = set()

    while heap:
        dist, vertex = heapq.heappop(heap)

        if vertex == end:
            return dist

        if vertex in visited:
            continue
        visited.add(vertex)

        for neighbor, weight, edge_type in graph[vertex]:
            if edge_type == allowed_type and neighbor not in visited:
                new_dist = dist + weight
                if new_dist < distances.get(neighbor, float("inf")):
                    distances[neighbor] = new_dist
                    heapq.heappush(heap, (new_dist, neighbor))

    return -1
```

### Pattern 3: Binary Search on Answer + BFS

```python
from collections import deque


def minimum_effort_path(heights: list[list[int]]) -> int:
    """Find path minimizing maximum absolute difference (binary search + BFS)."""
    rows, cols = len(heights), len(heights[0])

    def can_reach(max_effort: int) -> bool:
        visited = [[False] * cols for _ in range(rows)]
        queue: deque[tuple[int, int]] = deque([(0, 0)])
        visited[0][0] = True

        while queue:
            r, c = queue.popleft()

            if r == rows - 1 and c == cols - 1:
                return True

            for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                nr, nc = r + dr, c + dc
                if (
                    0 <= nr < rows
                    and 0 <= nc < cols
                    and not visited[nr][nc]
                    and abs(heights[nr][nc] - heights[r][c]) <= max_effort
                ):
                    visited[nr][nc] = True
                    queue.append((nr, nc))

        return False

    lo, hi = 0, 10**6
    while lo < hi:
        mid = (lo + hi) // 2
        if can_reach(mid):
            hi = mid
        else:
            lo = mid + 1

    return lo
```

### Pattern 4: Dijkstra with State

```python
import heapq


def shortest_path_binary_matrix(grid: list[list[int]]) -> int:
    """Shortest path in binary matrix (0 = open, 1 = blocked)."""
    n = len(grid)
    if grid[0][0] == 1 or grid[n - 1][n - 1] == 1:
        return -1

    # Dijkstra: distance = number of steps
    heap: list[tuple[int, int, int]] = [(1, 0, 0)]  # (steps, row, col)
    visited: set[tuple[int, int]] = {(0, 0)}

    while heap:
        steps, r, c = heapq.heappop(heap)

        if r == n - 1 and c == n - 1:
            return steps

        for dr in [-1, 0, 1]:
            for dc in [-1, 0, 1]:
                nr, nc = r + dr, c + dc
                if (
                    0 <= nr < n
                    and 0 <= nc < n
                    and grid[nr][nc] == 0
                    and (nr, nc) not in visited
                ):
                    visited.add((nr, nc))
                    heapq.heappush(heap, (steps + 1, nr, nc))

    return -1
```

### Pattern 5: Union-Find (for Kruskal's)

```python
class UnionFind:
    """Disjoint set union with path compression and union by rank."""

    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.components = n

    def find(self, x: int) -> int:
        """Find root with path compression."""
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, x: int, y: int) -> bool:
        """Union by rank. Returns True if merged (were in different components)."""
        root_x, root_y = self.find(x), self.find(y)

        if root_x == root_y:
            return False  # Already in same component

        if self.rank[root_x] < self.rank[root_y]:
            root_x, root_y = root_y, root_x

        self.parent[root_y] = root_x
        if self.rank[root_x] == self.rank[root_y]:
            self.rank[root_x] += 1

        self.components -= 1
        return True

    def connected(self, x: int, y: int) -> bool:
        """Check if x and y are in the same component."""
        return self.find(x) == self.find(y)
```

---

## Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│ Shortest Path Summary                                       │
├─────────────────────────────────────────────────────────────┤
│ Single source, no negatives:  Dijkstra's  O((V+E) log V)   │
│ Single source, negatives:     Bellman-Ford O(V × E)        │
│ All pairs:                    Floyd-Warshall O(V³)         │
│ Unweighted graph:             BFS          O(V + E)        │
├─────────────────────────────────────────────────────────────┤
│ Key: Always check for negative weights before choosing!     │
└─────────────────────────────────────────────────────────────┘
```

```
Algorithm Decision Tree:

Need all-pairs shortest path?
  ├─ YES → Floyd-Warshall (O(V³))
  └─ NO
      ├─ Graph has negative weights?
      │   ├─ YES → Bellman-Ford (O(V × E))
      │   └─ NO → Dijkstra's (O((V+E) log V))
      └─ Graph is unweighted?
          └─ YES → BFS (O(V + E))  ← Simplest!
```

---

**Next: [Minimum Spanning Tree](./MST.md) →**
