# BFS — Breadth-First Search

> Explore graphs layer by layer. BFS guarantees the shortest path in unweighted graphs and is the foundation for level-order traversals.

**Phase:** 3 - Trees & Graphs | **Time:** 3h

[Back to Index](../README.md) | [Previous: Representation](./Representation.md) | [Next: DFS](./DFS.md)

---

## Table of Contents

1. [The Concept](#1-the-concept)
2. [Queue-Based Approach](#2-queue-based-approach)
3. [Step-by-Step Walkthrough](#3-step-by-step-walkthrough)
4. [Python Implementation](#4-python-implementation)
5. [BFS on a Matrix](#5-bfs-on-a-matrix)
6. [Time and Space Complexity](#6-time-and-space-complexity)
7. [Level-Order Processing](#7-level-order-processing)
8. [Shortest Path in Unweighted Graph](#8-shortest-path-in-unweighted-graph)
9. [Applications](#9-applications)
10. [Common Mistakes](#10-common-mistakes)

---

## 1. The Concept

BFS explores a graph **layer by layer**, visiting all neighbors of a vertex before moving to the next depth level. It uses a **queue** (FIFO) to track which vertex to visit next.

```
BFS Exploration Order:

Level 0:  A                 ← Start here
Level 1:  B, C              ← Visit all neighbors of A
Level 2:  D, E, F           ← Visit all neighbors of B and C
Level 3:  G, H              ← Visit all neighbors of D, E, F

        A
       / \
      B   C
     / \   \
    D   E   F
   /     \
  G       H

BFS order: A → B → C → D → E → F → G → H
```

### Key Insight

BFS is like dropping a stone in water—ripples expand outward equally in all directions. Each "ripple" is a level.

```
Level 0:  ·               Stone hits water
Level 1:  · ·             First ripple
Level 2:  · · ·           Second ripple
Level 3:  · · · ·         Third ripple
```

---

## 2. Queue-Based Approach

BFS uses a **queue** to manage the frontier (vertices to visit next):

```
Algorithm BFS(graph, start):
  1. Create empty queue Q
  2. Mark start as visited
  3. Enqueue start into Q
  4. While Q is not empty:
     a. Dequeue vertex v from Q
     b. Process v
     c. For each unvisited neighbor n of v:
        - Mark n as visited
        - Enqueue n into Q
```

### Queue Visualization

```
Graph:
    A ─── B
    │   ╱
    │  ╱
    C ─── D

Step 1: Queue = [A], Visited = {A}
        Process A → neighbors: B, C

Step 2: Queue = [B, C], Visited = {A, B, C}
        Process B → neighbors: A(visited), C(visited), D

Step 3: Queue = [C, D], Visited = {A, B, C, D}
        Process C → neighbors: A(visited), B(visited), D(visited)

Step 4: Queue = [D], Visited = {A, B, C, D}
        Process D → all neighbors visited

Step 5: Queue = [], DONE
BFS Order: A → B → C → D
```

---

## 3. Step-by-Step Walkthrough

```
Graph:
    0 ──→ 1
    │     │
    ↓     ↓
    2 ──→ 3 ──→ 4
              ↑
    5 ────────┘

Adjacency List:
  0 → [1, 2]
  1 → [3]
  2 → [3]
  3 → [4]
  4 → []
  5 → [3]
```

```
Step │ Queue      │ Visited         │ Process │ Output
─────┼────────────┼─────────────────┼─────────┼────────
  1  │ [0]        │ {0}             │ 0       │ 0
  2  │ [1, 2]     │ {0, 1, 2}      │ 1       │ 0, 1
  3  │ [2, 3]     │ {0, 1, 2, 3}   │ 2       │ 0, 1, 2
  4  │ [3]        │ {0, 1, 2, 3}   │ 3       │ 0, 1, 2, 3
  5  │ [4]        │ {0, 1, 2, 3, 4}│ 4       │ 0, 1, 2, 3, 4
  6  │ []         │ {0..5}         │ (5 never reached from 0)

Wait—vertex 5 is not reachable from 0!
BFS only visits vertices in the same connected component.
```

### Correct Walkthrough (considering all vertices)

```
If we start BFS from vertex 0 and graph is undirected:

    0 ─── 1
    │   ╱
    │  ╱
    2 ─── 3 ─── 4
          ↑
    5 ────┘

Step │ Queue      │ Visited         │ Process │ Output
─────┼────────────┼─────────────────┼─────────┼────────
  1  │ [0]        │ {0}             │ 0       │ 0
  2  │ [1, 2]     │ {0, 1, 2}      │ 1       │ 0, 1
  3  │ [2, 3]     │ {0, 1, 2, 3}   │ 2       │ 0, 1, 2
  4  │ [3]        │ {0, 1, 2, 3}   │ 3       │ 0, 1, 2, 3
  5  │ [4, 5]     │ {0..5}         │ 4       │ 0, 1, 2, 3, 4
  6  │ [5]        │ {0..5}         │ 5       │ 0, 1, 2, 3, 4, 5
  7  │ []         │ {0..5}         │ DONE    │

BFS Traversal: 0, 1, 2, 3, 4, 5
```

---

## 4. Python Implementation

### Basic BFS Traversal

```python
from collections import deque
from typing import TypeAlias

AdjacencyList: TypeAlias = dict[str, list[str]]


def bfs(graph: AdjacencyList, start: str) -> list[str]:
    """BFS traversal returning vertices in visit order."""
    visited: set[str] = {start}
    queue: deque[str] = deque([start])
    order: list[str] = []

    while queue:
        vertex = queue.popleft()
        order.append(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)

    return order


# Example usage
graph: AdjacencyList = {
    "A": ["B", "C"],
    "B": ["A", "D", "E"],
    "C": ["A", "F"],
    "D": ["B"],
    "E": ["B", "F"],
    "F": ["C", "E"],
}

print(bfs(graph, "A"))
# Output: ['A', 'B', 'C', 'D', 'E', 'F']
```

### BFS with Level Tracking

```python
from collections import deque


def bfs_by_level(graph: AdjacencyList, start: str) -> list[list[str]]:
    """BFS that returns vertices grouped by level."""
    visited: set[str] = {start}
    queue: deque[str] = deque([start])
    levels: list[list[str]] = []

    while queue:
        level_size = len(queue)
        current_level: list[str] = []

        for _ in range(level_size):
            vertex = queue.popleft()
            current_level.append(vertex)

            for neighbor in graph[vertex]:
                if neighbor not in visited:
                    visited.add(neighbor)
                    queue.append(neighbor)

        levels.append(current_level)

    return levels


# Example usage
graph: AdjacencyList = {
    "A": ["B", "C"],
    "B": ["A", "D", "E"],
    "C": ["A", "F"],
    "D": ["B"],
    "E": ["B", "F"],
    "F": ["C", "E"],
}

levels = bfs_by_level(graph, "A")
for i, level in enumerate(levels):
    print(f"Level {i}: {level}")
# Level 0: ['A']
# Level 1: ['B', 'C']
# Level 2: ['D', 'E', 'F']
```

### BFS for Disconnected Graph

```python
from collections import deque


def bfs_all_components(graph: AdjacencyList) -> list[list[str]]:
    """BFS on disconnected graph—finds all components."""
    visited: set[str] = set()
    components: list[list[str]] = []

    for vertex in graph:
        if vertex not in visited:
            component = bfs_component(graph, vertex, visited)
            components.append(component)

    return components


def bfs_component(
    graph: AdjacencyList, start: str, visited: set[str]
) -> list[str]:
    """BFS from start, marking all reachable vertices as visited."""
    queue: deque[str] = deque([start])
    visited.add(start)
    component: list[str] = []

    while queue:
        vertex = queue.popleft()
        component.append(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)

    return component


# Example: disconnected graph
graph: AdjacencyList = {
    "A": ["B"],
    "B": ["A"],
    "C": ["D"],
    "D": ["C"],
    "E": [],
}

components = bfs_all_components(graph)
print(components)
# [['A', 'B'], ['C', 'D'], ['E']]
```

---

## 5. BFS on a Matrix

BFS is commonly used on grids (2D matrices) for problems like shortest path in a maze.

```python
from collections import deque


def bfs_matrix(
    grid: list[list[int]], start: tuple[int, int]
) -> list[tuple[int, int]]:
    """BFS on a 2D grid. 0 = open, 1 = wall."""
    rows, cols = len(grid), len(grid[0])
    visited: set[tuple[int, int]] = {start}
    queue: deque[tuple[int, int]] = deque([start])
    order: list[tuple[int, int]] = []

    # 4-directional movement: up, right, down, left
    directions = [(-1, 0), (0, 1), (1, 0), (0, -1)]

    while queue:
        row, col = queue.popleft()
        order.append((row, col))

        for dr, dc in directions:
            new_row, new_col = row + dr, col + dc

            if (
                0 <= new_row < rows
                and 0 <= new_col < cols
                and grid[new_row][new_col] == 0
                and (new_row, new_col) not in visited
            ):
                visited.add((new_row, new_col))
                queue.append((new_row, new_col))

    return order


# Example: Maze
maze = [
    [0, 0, 1, 0],
    [1, 0, 1, 0],
    [0, 0, 0, 0],
    [0, 1, 1, 0],
]

path = bfs_matrix(maze, (0, 0))
print(path)
# [(0,0), (0,1), (1,1), (2,1), (2,0), (2,2), (2,3), (1,3), (0,3), (3,0)]
```

### ASCII Visualization of Matrix BFS

```
Maze (0=open, 1=wall):
  [0, 0, 1, 0]
  [1, 0, 1, 0]
  [0, 0, 0, 0]
  [0, 1, 1, 0]

BFS from (0,0):

Step 1:  0 0 1 0     Step 2:  0 0 1 0     Step 3:  0 0 1 0
         1 0 1 0              1 1 1 0              1 1 1 0
         0 0 0 0              0 0 0 0              0 2 0 0
         0 1 1 0              0 1 1 0              0 1 1 0
        (0,0) visited       (0,1) visited       (1,1) visited

Step 4:  0 0 1 0     Step 5:  0 0 1 0     Step 6:  0 0 1 0
         1 1 1 0              1 1 1 0              1 1 1 0
         0 2 0 0              0 2 0 0              0 2 0 0
         0 1 1 0              0 1 1 0              0 1 1 0
        (2,1) visited       (2,0) visited       (2,2) visited
```

---

## 6. Time and Space Complexity

### Time Complexity: O(V + E)

```
Where:
  V = number of vertices
  E = number of edges

Why O(V + E)?
  - Each vertex is dequeued exactly once: O(V)
  - Each edge is examined exactly once (undirected) or twice (directed): O(E)
  - Total: O(V + E)

For adjacency matrix: O(V²)
  - Finding neighbors requires scanning entire row: O(V)
  - Total: O(V × V) = O(V²)
```

### Space Complexity: O(V)

```
Where:
  V = number of vertices

Why O(V)?
  - Queue can hold at most V vertices: O(V)
  - Visited set stores at most V vertices: O(V)
  - Total: O(V)

Worst case: Complete graph, queue holds ~V/2 vertices at widest level
```

### Comparison Table

```
┌────────────────────────┬──────────────┬──────────────┐
│ Representation         │ Time         │ Space        │
├────────────────────────┼──────────────┼──────────────┤
│ Adjacency List         │ O(V + E)     │ O(V)         │
│ Adjacency Matrix       │ O(V²)        │ O(V)         │
└────────────────────────┴──────────────┴──────────────┘
```

---

## 7. Level-Order Processing

### Binary Tree Level Order (BFS Application)

```python
from collections import deque
from typing import Optional


class TreeNode:
    def __init__(
        self, val: int = 0,
        left: Optional["TreeNode"] = None,
        right: Optional["TreeNode"] = None,
    ) -> None:
        self.val = val
        self.left = left
        self.right = right


def level_order(root: Optional[TreeNode]) -> list[list[int]]:
    """BFS level-order traversal of binary tree."""
    if not root:
        return []

    result: list[list[int]] = []
    queue: deque[TreeNode] = deque([root])

    while queue:
        level_size = len(queue)
        current_level: list[int] = []

        for _ in range(level_size):
            node = queue.popleft()
            current_level.append(node.val)

            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)

        result.append(current_level)

    return result
```

### Zigzag Level Order

```python
from collections import deque
from typing import Optional


def zigzag_level_order(root: Optional[TreeNode]) -> list[list[int]]:
    """BFS with alternating left-to-right, right-to-left."""
    if not root:
        return []

    result: list[list[int]] = []
    queue: deque[TreeNode] = deque([root])
    left_to_right = True

    while queue:
        level_size = len(queue)
        current_level: list[int] = []

        for _ in range(level_size):
            node = queue.popleft()

            if left_to_right:
                current_level.append(node.val)
            else:
                current_level.insert(0, node.val)

            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)

        result.append(current_level)
        left_to_right = not left_to_right

    return result
```

---

## 8. Shortest Path in Unweighted Graph

BFS **guarantees** the shortest path in unweighted graphs because it explores all vertices at distance d before any at distance d+1.

```python
from collections import deque


def shortest_path_bfs(
    graph: AdjacencyList, start: str, end: str
) -> list[str]:
    """Find shortest path between start and end using BFS."""
    if start == end:
        return [start]

    visited: set[str] = {start}
    queue: deque[str] = deque([start])
    parent: dict[str, str | None] = {start: None}

    while queue:
        vertex = queue.popleft()

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                visited.add(neighbor)
                parent[neighbor] = vertex
                queue.append(neighbor)

                if neighbor == end:
                    return reconstruct_path(parent, start, end)

    return []  # No path found


def reconstruct_path(
    parent: dict[str, str | None], start: str, end: str
) -> list[str]:
    """Reconstruct path from parent dictionary."""
    path: list[str] = []
    current: str | None = end

    while current is not None:
        path.append(current)
        current = parent.get(current)

    path.reverse()
    return path if path[0] == start else []


# Example
graph: AdjacencyList = {
    "A": ["B", "C"],
    "B": ["A", "D", "E"],
    "C": ["A", "F"],
    "D": ["B"],
    "E": ["B", "F"],
    "F": ["C", "E"],
}

print(shortest_path_bfs(graph, "A", "F"))
# Output: ['A', 'C', 'F']  (length 2, not A→B→E→F which is length 3)
```

### ASCII Walkthrough

```
Finding shortest path from A to F:

    A ─── B
    │   ╱
    │  ╱
    C ─── F
     ╲
      E ─── D

BFS explores level by level:
  Level 0: A
  Level 1: B, C
  Level 2: D, E, F  ← F found here!

Shortest path: A → C → F (length 2)

Without BFS, we might find A → B → E → F (length 3) first.
BFS guarantees shortest because it checks all length-2 paths
before any length-3 path.
```

---

## 9. Applications

### 1. Clone Graph

```python
from collections import deque


class Node:
    def __init__(self, val: int = 0, neighbors: list["Node"] | None = None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []


def clone_graph_bfs(node: Node | None) -> Node | None:
    """Clone a graph using BFS."""
    if not node:
        return None

    clones: dict[int, Node] = {node.val: Node(node.val)}
    queue: deque[Node] = deque([node])

    while queue:
        current = queue.popleft()

        for neighbor in current.neighbors:
            if neighbor.val not in clones:
                clones[neighbor.val] = Node(neighbor.val)
                queue.append(neighbor)

            clones[current.val].neighbors.append(clones[neighbor.val])

    return clones[node.val]
```

### 2. Number of Islands (Matrix BFS)

```python
from collections import deque


def num_islands(grid: list[list[str]]) -> int:
    """Count connected components of '1's in a grid."""
    if not grid:
        return 0

    rows, cols = len(grid), len(grid[0])
    visited: set[tuple[int, int]] = set()
    island_count = 0

    def bfs(r: int, c: int) -> None:
        queue: deque[tuple[int, int]] = deque([(r, c)])
        visited.add((r, c))

        while queue:
            row, col = queue.popleft()

            for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                nr, nc = row + dr, col + dc
                if (
                    0 <= nr < rows
                    and 0 <= nc < cols
                    and grid[nr][nc] == "1"
                    and (nr, nc) not in visited
                ):
                    visited.add((nr, nc))
                    queue.append((nr, nc))

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in visited:
                bfs(r, c)
                island_count += 1

    return island_count
```

### 3. Rotting Oranges (Multi-Source BFS)

```python
from collections import deque


def oranges_rotting(grid: list[list[int]]) -> int:
    """Multi-source BFS: all rotten oranges rot fresh ones simultaneously."""
    rows, cols = len(grid), len(grid[0])
    queue: deque[tuple[int, int]] = deque()
    fresh = 0

    # Initialize: find all rotten oranges
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                queue.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1

    if fresh == 0:
        return 0

    minutes = 0
    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    while queue:
        minutes += 1
        level_size = len(queue)

        for _ in range(level_size):
            r, c = queue.popleft()

            for dr, dc in directions:
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    queue.append((nr, nc))

    return minutes - 1 if fresh == 0 else -1
```

### 4. Word Ladder

```python
from collections import deque


def ladder_length(begin_word: str, end_word: str, word_list: list[str]) -> int:
    """Find shortest transformation sequence (BFS on word graph)."""
    word_set = set(word_list)

    if end_word not in word_set:
        return 0

    queue: deque[tuple[str, int]] = deque([(begin_word, 1)])
    visited: set[str] = {begin_word}

    while queue:
        word, length = queue.popleft()

        for i in range(len(word)):
            for c in "abcdefghijklmnopqrstuvwxyz":
                new_word = word[:i] + c + word[i + 1 :]

                if new_word == end_word:
                    return length + 1

                if new_word in word_set and new_word not in visited:
                    visited.add(new_word)
                    queue.append((new_word, length + 1))

    return 0
```

---

## 10. Common Mistakes

### Mistake 1: Forgetting to Mark Visited Before Enqueue

```python
# WRONG: Can cause infinite loop
def bfs_wrong(graph: AdjacencyList, start: str) -> list[str]:
    visited: set[str] = {start}
    queue: deque[str] = deque([start])
    order: list[str] = []

    while queue:
        vertex = queue.popleft()
        order.append(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                queue.append(neighbor)
                visited.add(neighbor)  # ← TOO LATE! Same neighbor enqueued twice

    return order

# CORRECT: Mark BEFORE enqueueing
def bfs_correct(graph: AdjacencyList, start: str) -> list[str]:
    visited: set[str] = {start}
    queue: deque[str] = deque([start])
    order: list[str] = []

    while queue:
        vertex = queue.popleft()
        order.append(vertex)

        for neighbor in graph[vertex]:
            if neighbor not in visited:
                visited.add(neighbor)  # ← Mark immediately
                queue.append(neighbor)

    return order
```

### Mistake 2: Not Handling Disconnected Graphs

```python
# WRONG: Only visits one component
def bfs_one_component(graph: AdjacencyList, start: str) -> list[str]:
    visited: set[str] = {start}
    queue: deque[str] = deque([start])
    order: list[str] = []

    while queue:
        vertex = queue.popleft()
        order.append(vertex)
        for neighbor in graph[vertex]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)

    return order  # Missing vertices in other components!

# CORRECT: Loop through all vertices
def bfs_all(graph: AdjacencyList) -> list[str]:
    visited: set[str] = set()
    order: list[str] = []

    for vertex in graph:
        if vertex not in visited:
            visited.add(vertex)
            queue: deque[str] = deque([vertex])
            while queue:
                v = queue.popleft()
                order.append(v)
                for neighbor in graph[v]:
                    if neighbor not in visited:
                        visited.add(neighbor)
                        queue.append(neighbor)

    return order
```

### Mistake 3: Using Deque Wrong

```python
from collections import deque

# WRONG: Using append/pop (stack behavior - DFS!)
queue: deque[str] = deque()
queue.append("A")  # add to end
queue.pop()        # remove from end → LIFO! This is DFS!

# CORRECT: Using append/popleft (queue behavior - BFS)
queue: deque[str] = deque()
queue.append("A")     # add to end
queue.popleft()       # remove from front → FIFO! This is BFS!
```

---

## Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│ BFS Summary                                                 │
├─────────────────────────────────────────────────────────────┤
│ Data structure:  Queue (FIFO)                               │
│ Exploration:     Level by level                             │
│ Time:            O(V + E) with adjacency list               │
│ Space:           O(V)                                       │
│ Guarantees:      Shortest path in unweighted graphs         │
│ Use for:         Level-order, shortest path, connectivity   │
│ Key trick:       Mark visited BEFORE enqueue                │
└─────────────────────────────────────────────────────────────┘
```

```
BFS vs DFS:

BFS:                    DFS:
  A                       A
  ↓                       ↓
  B → C                   B → D
  ↓   ↓                   ↑
  D   E → F               C → E → F

Uses Queue              Uses Stack/Recursion
Level by level          Go deep first
Shortest path           Topological sort
More memory             Less memory
```

---

**Next: [DFS — Depth-First Search](./DFS.md) →**
