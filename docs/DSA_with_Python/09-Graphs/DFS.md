# DFS — Depth-First Search

> Explore graphs by going as deep as possible before backtracking. DFS is essential for cycle detection, topological sorting, and finding connected components.

**Phase:** 3 - Trees & Graphs | **Time:** 3h

[Back to Index](../README.md) | [Previous: BFS](./BFS.md) | [Next: Shortest-Path](./Shortest-Path.md)

---

## Table of Contents

1. [The Concept](#1-the-concept)
2. [Recursive Approach](#2-recursive-approach)
3. [Iterative Approach (Stack)](#3-iterative-approach-stack)
4. [Preorder, Inorder, Postorder](#4-preorder-inorder-postorder)
5. [Step-by-Step Walkthrough](#5-step-by-step-walkthrough)
6. [Python Implementation](#6-python-implementation)
7. [DFS on a Matrix](#7-dfs-on-a-matrix)
8. [Time and Space Complexity](#8-time-and-space-complexity)
9. [Applications](#9-applications)
10. [DFS vs BFS](#10-dfs-vs-bfs)

---

## 1. The Concept

DFS explores a graph by going **as deep as possible** along each branch before backtracking. It uses a **stack** (LIFO) or **recursion** (which uses the call stack).

```
DFS Exploration Order:

    A ─── B
    │   ╱
    │  ╱
    C ─── D ─── E
           ╲
            F

DFS from A (one possible order):
  A → B → D → E → F → C

DFS dives deep: A → B → D → E → F
Then backtracks: F → E → D → B → A
Then explores: A → C
```

### Key Insight

DFS is like exploring a maze by always taking the leftmost path and backtracking when stuck. It's the algorithm a human would naturally use to explore unknown territory.

```
DFS in a maze:

    ┌───┬───┬───┐
    │ A │   │ B │
    ├───┘   ├───┤
    │   C   │   │
    ├───┬───┘   │
    │ D │   E   │
    └───┴───────┘

Path: A → C → D (dead end) → backtrack → C → E (dead end) → backtrack → A → B
```

---

## 2. Recursive Approach

The recursive approach is the most natural way to implement DFS:

```
Algorithm DFS_recursive(graph, vertex, visited):
  1. Mark vertex as visited
  2. Process vertex
  3. For each neighbor of vertex:
     a. If neighbor not visited:
        DFS_recursive(graph, neighbor, visited)
```

### Recursion Stack Visualization

```
Graph:
    A ─── B
    │   ╱
    │  ╱
    C ─── D

DFS from A:

Call stack:
  dfs(A)          ← Start
    dfs(B)        ← Go deep
      dfs(D)     ← Go deeper
        return   ← D has no unvisited neighbors
      return     ← B done
    dfs(C)       ← Backtrack, try next neighbor
      return     ← C's neighbors all visited
  return         ← Done!

Order: A → B → D → C
```

---

## 3. Iterative Approach (Stack)

Use an explicit stack to avoid recursion depth limits:

```
Algorithm DFS_iterative(graph, start):
  1. Create empty stack S
  2. Push start onto S
  3. While S is not empty:
     a. Pop vertex v from S
     b. If v not visited:
        - Mark v as visited
        - Process v
        - Push all unvisited neighbors onto S
```

### Stack Visualization

```
Graph:
    A ─── B
    │   ╱
    │  ╱
    C ─── D

DFS from A using stack:

Step │ Stack    │ Visited      │ Process │ Output
─────┼──────────┼──────────────┼─────────┼────────
  1  │ [A]      │ {A}          │ A       │ A
  2  │ [B, C]   │ {A, B, C}   │ C       │ A, C
  3  │ [B, D]   │ {A, B, C, D}│ D       │ A, C, D
  4  │ [B]      │ {A, B, C, D}│ B       │ A, C, D, B
  5  │ []       │              │ DONE    │

Note: Stack is LIFO, so B is processed after D (pushed first, but C and D on top)
```

---

## 4. Preorder, Inorder, Postorder

For graphs (and trees), DFS can process vertices at different times:

```
Graph:
    A ─── B
    │   ╱
    │  ╱
    C ─── D

Processing Times:

PREORDER (process when FIRST visited):
  A(pre) → B(pre) → D(pre) → C(pre)
  Order: A, B, D, C

POSTORDER (process when FINISHING):
  A(post) ← B(post) ← D(post) ← C(post)
  Actually: C(post), D(post), B(post), A(post)
  Order: C, D, B, A
```

### Visual: When to Process

```
DFS from A:

    A ←─────────────┐
    │               │
    ↓               │
    B ←───────┐     │
    │         │     │
    ↓         │     │
    D ←──┐    │     │
    │    │    │     │
    ↓    │    │     │
    C ───┘    │     │
    │         │     │
    ↓         ↓     ↓
  POST    POST   POST  POST
  (C)     (D)    (B)   (A)

PREORDER:  A, B, D, C  (top of each call)
POSTORDER: C, D, B, A  (bottom of each call)
```

---

## 5. Step-by-Step Walkthrough

```
Graph (directed):
    0 → 1
    ↓   ↓
    2 → 3 → 4
          ↑
    5 ────┘

Adjacency List:
  0 → [1, 2]
  1 → [3]
  2 → [3]
  3 → [4]
  4 → []
  5 → [3]
```

### Recursive DFS Walkthrough

```
Step │ Call Stack        │ Visited         │ Process │ Output
─────┼───────────────────┼─────────────────┼─────────┼────────
  1  │ dfs(0)            │ {0}             │ 0       │ 0
  2  │ dfs(0) → dfs(1)   │ {0, 1}         │ 1       │ 0, 1
  3  │ dfs(0) → dfs(1) → dfs(3) │ {0,1,3} │ 3      │ 0, 1, 3
  4  │ dfs(0) → dfs(1) → dfs(3) → dfs(4) │ {0,1,3,4} │ 4 │ 0,1,3,4
  5  │ dfs(0) → dfs(1) → dfs(3) → return │ {0,1,3,4} │ - │ -
  6  │ dfs(0) → dfs(1) → return │ {0,1,3,4} │ -    │ -
  7  │ dfs(0) → dfs(2)   │ {0,1,2,3,4}   │ 2       │ 0, 1, 3, 4, 2
  8  │ dfs(0) → dfs(2) → dfs(3) → return │ visited │ - │ -
  9  │ dfs(0) → return   │ {0,1,2,3,4}   │ -       │ -
  10 │ return            │ {0,1,2,3,4}   │ DONE    │

DFS Order: 0, 1, 3, 4, 2

Note: Vertex 5 is not reachable from 0!
```

---

## 6. Python Implementation

### Basic DFS (Recursive)

```python
from typing import TypeAlias

AdjacencyList: TypeAlias = dict[str, list[str]]


def dfs_recursive(graph: AdjacencyList, start: str) -> list[str]:
    """DFS traversal using recursion."""
    visited: set[str] = set()
    order: list[str] = []

    def _dfs(vertex: str) -> None:
        visited.add(vertex)
        order.append(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                _dfs(neighbor)

    _dfs(start)
    return order


# Example
graph: AdjacencyList = {
    "A": ["B", "C"],
    "B": ["A", "D", "E"],
    "C": ["A", "F"],
    "D": ["B"],
    "E": ["B", "F"],
    "F": ["C", "E"],
}

print(dfs_recursive(graph, "A"))
# Output: ['A', 'B', 'D', 'E', 'F', 'C']
```

### Basic DFS (Iterative)

```python
from collections import deque


def dfs_iterative(graph: AdjacencyList, start: str) -> list[str]:
    """DFS traversal using explicit stack."""
    visited: set[str] = set()
    stack: deque[str] = deque([start])
    order: list[str] = []

    while stack:
        vertex = stack.pop()

        if vertex not in visited:
            visited.add(vertex)
            order.append(vertex)

            # Reverse to process neighbors in original order
            for neighbor in reversed(graph[vertex]):
                if neighbor not in visited:
                    stack.append(neighbor)

    return order


# Example
graph: AdjacencyList = {
    "A": ["B", "C"],
    "B": ["A", "D", "E"],
    "C": ["A", "F"],
    "D": ["B"],
    "E": ["B", "F"],
    "F": ["C", "E"],
}

print(dfs_iterative(graph, "A"))
# Output: ['A', 'B', 'D', 'E', 'F', 'C']
```

### DFS with Preorder and Postorder

```python
def dfs_pre_post(graph: AdjacencyList, start: str) -> tuple[list[str], list[str]]:
    """DFS returning both preorder and postorder."""
    visited: set[str] = set()
    preorder: list[str] = []
    postorder: list[str] = []

    def _dfs(vertex: str) -> None:
        visited.add(vertex)
        preorder.append(vertex)  # Process on entry

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                _dfs(neighbor)

        postorder.append(vertex)  # Process on exit

    _dfs(start)
    return preorder, postorder


# Example
graph: AdjacencyList = {
    "A": ["B", "C"],
    "B": ["A", "D"],
    "C": ["A"],
    "D": ["B"],
}

pre, post = dfs_pre_post(graph, "A")
print(f"Preorder:  {pre}")   # ['A', 'B', 'D', 'C']
print(f"Postorder: {post}")  # ['D', 'B', 'C', 'A']
```

### DFS for Disconnected Graph

```python
def dfs_all_components(graph: AdjacencyList) -> list[list[str]]:
    """DFS on disconnected graph—finds all components."""
    visited: set[str] = set()
    components: list[list[str]] = []

    def _dfs(vertex: str, component: list[str]) -> None:
        visited.add(vertex)
        component.append(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                _dfs(neighbor, component)

    for vertex in graph:
        if vertex not in visited:
            component: list[str] = []
            _dfs(vertex, component)
            components.append(component)

    return components


# Example: disconnected graph
graph: AdjacencyList = {
    "A": ["B"],
    "B": ["A"],
    "C": ["D"],
    "D": ["C"],
    "E": [],
}

components = dfs_all_components(graph)
print(components)
# [['A', 'B'], ['C', 'D'], ['E']]
```

---

## 7. DFS on a Matrix

```python
def dfs_matrix(
    grid: list[list[int]], start: tuple[int, int]
) -> list[tuple[int, int]]:
    """DFS on a 2D grid."""
    rows, cols = len(grid), len(grid[0])
    visited: set[tuple[int, int]] = set()
    order: list[tuple[int, int]] = []

    def _dfs(r: int, c: int) -> None:
        if (r, c) in visited:
            return

        visited.add((r, c))
        order.append((r, c))

        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            nr, nc = r + dr, c + dc
            if (
                0 <= nr < rows
                and 0 <= nc < cols
                and grid[nr][nc] == 0
                and (nr, nc) not in visited
            ):
                _dfs(nr, nc)

    _dfs(start[0], start[1])
    return order
```

### ASCII Walkthrough

```
Grid (0=open, 1=wall):
  [0, 0, 1, 0]
  [1, 0, 0, 0]
  [0, 0, 0, 1]
  [0, 1, 0, 0]

DFS from (0,0):

Step 1:  * 0 1 0      Step 2:  * * 1 0      Step 3:  * * 1 0
         1 0 0 0               1 * 0 0               1 * * 0
         0 0 0 1               0 0 0 1               0 0 * 1
         0 1 0 0               0 1 0 0               0 1 0 0
        Visit (0,0)           Visit (0,1)           Visit (1,1)

Step 4:  * * 1 0      Step 5:  * * 1 0      Step 6:  * * 1 0
         1 * * *               1 * * *               1 * * *
         0 0 * 1               0 * * 1               0 * * 1
         0 1 0 0               0 1 * 0               0 1 * *
        Visit (1,2)           Visit (2,2)           Visit (3,2)

Dead end at (3,2), backtrack...
DFS goes deep first, then backtracks when stuck.
```

---

## 8. Time and Space Complexity

### Time Complexity: O(V + E)

```
Where:
  V = number of vertices
  E = number of edges

Why O(V + E)?
  - Each vertex is visited exactly once: O(V)
  - Each edge is examined exactly once: O(E)
  - Total: O(V + E)
```

### Space Complexity: O(V)

```
Recursive DFS:
  - Recursion stack can go V deep in worst case: O(V)
  - Visited set: O(V)
  - Total: O(V)

Iterative DFS:
  - Stack can hold up to V vertices: O(V)
  - Visited set: O(V)
  - Total: O(V)

Worst case for recursion: Linear graph (linked list shape)
  A → B → C → D → E
  Recursion depth: V
  If V > Python recursion limit (1000), use iterative!
```

### Comparison

```
┌────────────────────────┬──────────────┬──────────────┐
│ Representation         │ Time         │ Space        │
├────────────────────────┼──────────────┼──────────────┤
│ Adjacency List         │ O(V + E)     │ O(V)         │
│ Adjacency Matrix       │ O(V²)        │ O(V)         │
└────────────────────────┴──────────────┴──────────────┘
```

---

## 9. Applications

### 1. Cycle Detection (Directed Graph)

```python
def has_cycle_directed(graph: AdjacencyList) -> bool:
    """Detect cycle in directed graph using DFS."""
    visited: set[str] = set()
    rec_stack: set[str] = set()  # Current recursion path

    def _dfs(vertex: str) -> bool:
        visited.add(vertex)
        rec_stack.add(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                if _dfs(neighbor):
                    return True
            elif neighbor in rec_stack:
                return True  # Back edge = cycle

        rec_stack.remove(vertex)
        return False

    for vertex in graph:
        if vertex not in visited:
            if _dfs(vertex):
                return True

    return False


# Example
graph: AdjacencyList = {
    "A": ["B"],
    "B": ["C"],
    "C": ["A"],  # Cycle: A → B → C → A
}

print(has_cycle_directed(graph))  # True
```

### 2. Cycle Detection (Undirected Graph)

```python
def has_cycle_undirected(graph: AdjacencyList) -> bool:
    """Detect cycle in undirected graph using DFS."""
    visited: set[str] = set()

    def _dfs(vertex: str, parent: str | None) -> bool:
        visited.add(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                if _dfs(neighbor, vertex):
                    return True
            elif neighbor != parent:
                return True  # Back edge (not to parent) = cycle

        return False

    for vertex in graph:
        if vertex not in visited:
            if _dfs(vertex, None):
                return True

    return False
```

### 3. Connected Components

```python
def find_components(graph: AdjacencyList) -> list[list[str]]:
    """Find all connected components using DFS."""
    visited: set[str] = set()
    components: list[list[str]] = []

    def _dfs(vertex: str, component: list[str]) -> None:
        visited.add(vertex)
        component.append(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                _dfs(neighbor, component)

    for vertex in graph:
        if vertex not in visited:
            component: list[str] = []
            _dfs(vertex, component)
            components.append(sorted(component))

    return components


# Example
graph: AdjacencyList = {
    "1": ["2"],
    "2": ["1", "3"],
    "3": ["2"],
    "4": ["5"],
    "5": ["4"],
    "6": [],
}

print(find_components(graph))
# [['1', '2', '3'], ['4', '5'], ['6']]
```

### 4. Topological Sort (DFS-Based)

```python
def topological_sort_dfs(graph: AdjacencyList) -> list[str]:
    """Topological sort using DFS (reverse postorder)."""
    visited: set[str] = set()
    order: list[str] = []

    def _dfs(vertex: str) -> None:
        visited.add(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                _dfs(neighbor)

        order.append(vertex)  # Postorder

    for vertex in graph:
        if vertex not in visited:
            _dfs(vertex)

    order.reverse()  # Reverse postorder = topological order
    return order


# Example: Course prerequisites
prereqs: AdjacencyList = {
    "CS101": ["CS201", "CS102"],
    "CS102": ["CS202"],
    "CS201": ["CS301"],
    "CS202": ["CS301"],
    "CS301": [],
}

print(topological_sort_dfs(prereqs))
# ['CS101', 'CS102', 'CS201', 'CS202', 'CS301'] (or similar valid order)
```

### 5. Path Finding Between Two Vertices

```python
def has_path(graph: AdjacencyList, start: str, end: str) -> bool:
    """Check if path exists between start and end."""
    if start == end:
        return True

    visited: set[str] = {start}
    stack: list[str] = [start]

    while stack:
        vertex = stack.pop()

        for neighbor in graph[vertex]:
            if neighbor == end:
                return True
            if neighbor not in visited:
                visited.add(neighbor)
                stack.append(neighbor)

    return False
```

### 6. Find All Paths

```python
def find_all_paths(
    graph: AdjacencyList, start: str, end: str
) -> list[list[str]]:
    """Find all paths from start to end using DFS."""
    all_paths: list[list[str]] = []

    def _dfs(vertex: str, path: list[str]) -> None:
        if vertex == end:
            all_paths.append(path[:])
            return

        for neighbor in graph[vertex]:
            if neighbor not in path:
                path.append(neighbor)
                _dfs(neighbor, path)
                path.pop()  # Backtrack

    _dfs(start, [start])
    return all_paths


# Example
graph: AdjacencyList = {
    "A": ["B", "C"],
    "B": ["D"],
    "C": ["D"],
    "D": [],
}

print(find_all_paths(graph, "A", "D"))
# [['A', 'B', 'D'], ['A', 'C', 'D']]
```

---

## 10. DFS vs BFS

```
┌────────────────────┬──────────────────────┬──────────────────────┐
│ Feature            │ DFS                  │ BFS                  │
├────────────────────┼──────────────────────┼──────────────────────┤
│ Data structure     │ Stack / Recursion    │ Queue                │
│ Exploration        │ Go deep first        │ Level by level       │
│ Shortest path      │ ✗ Not guaranteed     │ ✓ Guaranteed         │
│ Space              │ O(V) worst case      │ O(V) worst case      │
│ Time               │ O(V + E)             │ O(V + E)             │
│ Memory for trees   │ O(height)            │ O(width)             │
│ Topological sort   │ ✓ Natural            │ ✓ With Kahn's        │
│ Cycle detection    │ ✓                    │ ✓                    │
│ Connected comps    │ ✓                    │ ✓                    │
│ Best for           │ Maze solving,        │ Shortest path,       │
│                    │ dependency analysis  │ level order          │
└────────────────────┴──────────────────────┴──────────────────────┘
```

### When to Use Which

```
Use DFS when:
  ✓ Need to explore all paths
  ✓ Topological sorting
  ✓ Cycle detection
  ✓ Solving mazes/puzzles
  ✓ Memory is limited (stack depth < queue width)
  ✓ Need to process in postorder

Use BFS when:
  ✓ Shortest path in unweighted graph
  ✓ Level-order processing
  ✓ Finding closest/farthest nodes
  ✓ Social network "degrees of separation"
  ✓ When graph is very deep (avoid stack overflow)
```

---

## Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│ DFS Summary                                                 │
├─────────────────────────────────────────────────────────────┤
│ Data structure:  Stack (LIFO) or Recursion                  │
│ Exploration:     Go deep, then backtrack                    │
│ Time:            O(V + E) with adjacency list               │
│ Space:           O(V)                                       │
│ Guarantees:      Finds all paths, detects cycles            │
│ Use for:         Topological sort, cycles, components       │
│ Key trick:       Use rec_stack for directed cycle detection │
│ Watch out:       Recursion depth limit on deep graphs       │
└─────────────────────────────────────────────────────────────┘
```

```
DFS Traversal Patterns:

Preorder:  Visit → Recurse → Neighbors
           A, B, D, C  (for the graph above)

Postorder: Neighbors → Recurse → Visit
           D, B, C, A  (for the graph above)

Inorder:   (Only for binary trees)
           Left → Visit → Right
```

---

**Next: [Shortest-Path Algorithms](./Shortest-Path.md) →**
