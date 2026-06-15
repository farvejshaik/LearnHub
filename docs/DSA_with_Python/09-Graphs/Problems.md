# Graph Problems

> Practice the most common graph problems from coding interviews. Master the patterns and you will solve any graph problem.

**Phase:** 3 - Trees & Graphs | **Time:** 3h

[Back to Index](../README.md) | [Previous: Topological Sort](./Topological-Sort.md)

---

## Table of Contents

1. [Easy Problems](#1-easy-problems)
2. [Medium Problems](#2-medium-problems)
3. [Hard Problems](#3-hard-problems)

---

## Problem Patterns

```
Pattern Recognition:

BFS Problems:
- Shortest path in unweighted graph
- Level-order traversal
- Rotting oranges (multi-source)
- Word ladder

DFS Problems:
- Cycle detection
- Connected components
- Path finding
- Flood fill

Topological Sort:
- Course schedule
- Task scheduling
- Build systems

Shortest Path:
- Dijkstra: non-negative weights
- Bellman-Ford: negative weights
- Floyd-Warshall: all pairs

MST:
- Kruskal's: sparse graphs
- Prim's: dense graphs
```

---

## 1. Easy Problems

### Problem 1: Number of Islands

**Pattern:** BFS/DFS on Matrix (Connected Components)

```
Given a 2D grid of '1's (land) and '0's (water), count the number of islands.

An island is formed by connecting adjacent '1's horizontally or vertically.

Example:
  Input:
    [["1","1","1","1","0"],
     ["1","1","0","1","0"],
     ["1","1","0","0","0"],
     ["0","0","0","0","0"]]
  Output: 1

  Input:
    [["1","1","0","0","0"],
     ["1","1","0","0","0"],
     ["0","0","1","0","0"],
     ["0","0","0","1","1"]]
  Output: 3
```

```python
from collections import deque


def num_islands(grid: list[list[str]]) -> int:
    """Count connected components of '1's using BFS."""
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

### Problem 2: Flood Fill

**Pattern:** BFS/DFS on Matrix

```
An image is represented by an m x n grid. Starting from (sr, sc), fill all
connected pixels of the same color with a new color.

Example:
  Input: image = [[1,1,1],[1,1,0],[1,0,1]], sr=1, sc=1, newColor=2
  Output: [[2,2,2],[2,2,0],[2,0,1]]
```

```python
from collections import deque


def flood_fill(
    image: list[list[int]], sr: int, sc: int, color: int
) -> list[list[int]]:
    """BFS flood fill."""
    rows, cols = len(image), len(image[0])
    original = image[sr][sc]

    if original == color:
        return image

    queue: deque[tuple[int, int]] = deque([(sr, sc)])

    while queue:
        r, c = queue.popleft()
        image[r][c] = color

        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            nr, nc = r + dr, c + dc
            if (
                0 <= nr < rows
                and 0 <= nc < cols
                and image[nr][nc] == original
            ):
                queue.append((nr, nc))

    return image
```

### Problem 3: Max Area of Island

**Pattern:** BFS/DFS on Matrix with Area Counting

```
Given a 2D grid, find the maximum area of an island.
An island is formed by connecting adjacent '1's.
Area = number of '1's in the island.

Example:
  Input: [[1,1,0,0,0],[1,1,0,0,0],[0,0,1,0,0],[0,0,0,1,1]]
  Output: 4 (the island with 4 connected '1's)
```

```python
from collections import deque


def max_area_of_island(grid: list[list[int]]) -> int:
    """Find largest connected component area."""
    rows, cols = len(grid), len(grid[0])
    visited: set[tuple[int, int]] = set()
    max_area = 0

    def bfs(r: int, c: int) -> int:
        queue: deque[tuple[int, int]] = deque([(r, c)])
        visited.add((r, c))
        area = 0

        while queue:
            row, col = queue.popleft()
            area += 1
            for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                nr, nc = row + dr, col + dc
                if (
                    0 <= nr < rows
                    and 0 <= nc < cols
                    and grid[nr][nc] == 1
                    and (nr, nc) not in visited
                ):
                    visited.add((nr, nc))
                    queue.append((nr, nc))

        return area

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1 and (r, c) not in visited:
                max_area = max(max_area, bfs(r, c))

    return max_area
```

---

## 2. Medium Problems

### Problem 4: Clone Graph

**Pattern:** BFS/DFS Graph Traversal

```
Given a reference to a node in a connected undirected graph, return a deep copy.

Each node has a value and a list of neighbors.

Example:
  Input: [[2,4],[1,3],[2,4],[1,3]]
  Output: [[2,4],[1,3],[2,4],[1,3]]
```

```python
from collections import deque


class Node:
    def __init__(
        self, val: int = 0, neighbors: list["Node"] | None = None
    ) -> None:
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []


def clone_graph_bfs(node: Node | None) -> Node | None:
    """Clone graph using BFS."""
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

### Problem 5: Course Schedule

**Pattern:** Cycle Detection / Topological Sort

```
There are numCourses courses. Some courses have prerequisites.
Determine if you can finish all courses.

prerequisites[i] = [a, b] means course a requires course b.

Example:
  Input: numCourses = 2, prerequisites = [[1,0]]
  Output: True (can finish: 0 -> 1)

  Input: numCourses = 2, prerequisites = [[1,0],[0,1]]
  Output: False (cycle: 0 -> 1 -> 0)
```

```python
from collections import deque


def can_finish(num_courses: int, prerequisites: list[list[int]]) -> bool:
    """Check if all courses can be finished (no cycle in DAG)."""
    graph: dict[int, list[int]] = {i: [] for i in range(num_courses)}
    in_degree: dict[int, int] = {i: 0 for i in range(num_courses)}

    for course, prereq in prerequisites:
        graph[prereq].append(course)
        in_degree[course] += 1

    queue: deque[int] = deque()
    for course in range(num_courses):
        if in_degree[course] == 0:
            queue.append(course)

    finished = 0
    while queue:
        course = queue.popleft()
        finished += 1
        for next_course in graph[course]:
            in_degree[next_course] -= 1
            if in_degree[next_course] == 0:
                queue.append(next_course)

    return finished == num_courses
```

### Problem 6: Course Schedule II

**Pattern:** Topological Sort

```
Return the ordering of courses to finish all courses.
If impossible, return empty array.

Example:
  Input: numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]
  Output: [0,1,2,3] or [0,2,1,3]
```

```python
from collections import deque


def find_order(num_courses: int, prerequisites: list[list[int]]) -> list[int]:
    """Return course order using Kahn's algorithm."""
    graph: dict[int, list[int]] = {i: [] for i in range(num_courses)}
    in_degree: dict[int, int] = {i: 0 for i in range(num_courses)}

    for course, prereq in prerequisites:
        graph[prereq].append(course)
        in_degree[course] += 1

    queue: deque[int] = deque()
    for course in range(num_courses):
        if in_degree[course] == 0:
            queue.append(course)

    order: list[int] = []
    while queue:
        course = queue.popleft()
        order.append(course)
        for next_course in graph[course]:
            in_degree[next_course] -= 1
            if in_degree[next_course] == 0:
                queue.append(next_course)

    return order if len(order) == num_courses else []
```

### Problem 7: Rotting Oranges

**Pattern:** Multi-Source BFS

```
In a grid, rotten oranges rot adjacent fresh oranges each minute.
Return the minimum time until no fresh orange remains, or -1 if impossible.

0 = empty, 1 = fresh, 2 = rotten

Example:
  Input: [[2,1,1],[1,1,0],[0,1,1]]
  Output: 4
```

```python
from collections import deque


def oranges_rotting(grid: list[list[int]]) -> int:
    """Multi-source BFS from all rotten oranges."""
    rows, cols = len(grid), len(grid[0])
    queue: deque[tuple[int, int]] = deque()
    fresh = 0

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

---

## 3. Hard Problems

### Problem 8: Word Ladder

**Pattern:** BFS on Implicit Graph

```
Given beginWord, endWord, and a wordList, find the shortest transformation
sequence from beginWord to endWord, changing one letter at a time.
Each intermediate word must be in wordList.

Example:
  Input: beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]
  Output: 5 (hit -> hot -> dot -> dog -> cog)
```

```python
from collections import deque


def ladder_length(
    begin_word: str, end_word: str, word_list: list[str]
) -> int:
    """BFS shortest transformation sequence."""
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

### Problem 9: Alien Dictionary

**Pattern:** Topological Sort

```
Given a sorted list of words in an alien language, determine the character order.

Example:
  Input: ["wrt","wrf","er","ett","rftt"]
  Output: "wertf"

  Explanation:
    wrt < wrf -> t < f
    wrf < er  -> w < e
    er < ett  -> r < t
    ett < rftt -> e < r
    Order: w -> e -> r -> t -> f
```

```python
from collections import deque


def alien_order(words: list[str]) -> str:
    """Determine character order using topological sort."""
    graph: dict[str, set[str]] = {c: set() for word in words for c in word}

    for i in range(len(words) - 1):
        w1, w2 = words[i], words[i + 1]
        min_len = min(len(w1), len(w2))

        if len(w1) > len(w2) and w1[:min_len] == w2[:min_len]:
            return ""

        for j in range(min_len):
            if w1[j] != w2[j]:
                graph[w1[j]].add(w2[j])
                break

    in_degree: dict[str, int] = {c: 0 for c in graph}
    for c in graph:
        for neighbor in graph[c]:
            in_degree[neighbor] += 1

    queue: deque[str] = deque()
    for c in graph:
        if in_degree[c] == 0:
            queue.append(c)

    order: list[str] = []
    while queue:
        c = queue.popleft()
        order.append(c)
        for neighbor in graph[c]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    return "".join(order) if len(order) == len(graph) else ""
```

---

## Problem Pattern Summary

```
Easy (3 problems):
  #1 Number of Islands      -> BFS/DFS connected components
  #2 Flood Fill             -> BFS/DFS matrix traversal
  #3 Max Area of Island     -> BFS/DFS with area counting

Medium (4 problems):
  #4 Clone Graph            -> BFS/DFS graph traversal
  #5 Course Schedule        -> Cycle detection (Kahn's/DFS)
  #6 Course Schedule II     -> Topological sort (Kahn's)
  #7 Rotting Oranges        -> Multi-source BFS

Hard (2 problems):
  #8 Word Ladder            -> BFS on implicit graph
  #9 Alien Dictionary       -> Topological sort from constraints
```

```
Pattern Decision Tree:

Matrix/Grid problem?
  +-> BFS/DFS on grid
  +-> Flood fill / connected components
  +-> Multi-source BFS (rotting oranges)

Directed graph with dependencies?
  +-> Topological sort
  +-> Cycle detection

Weighted graph shortest path?
  +-> Non-negative: Dijkstra's
  +-> Negative weights: Bellman-Ford
  +-> All pairs: Floyd-Warshall

Connect all vertices minimum cost?
  +-> MST (Kruskal's or Prim's)

Implicit graph (word transformations)?
  +-> BFS with state generation
```

---

## Tips for Graph Problems

```
1. IDENTIFY the graph type:
   - Is it given as adjacency list? Matrix? Edge list?
   - Is it directed or undirected?
   - Is it weighted or unweighted?

2. CHOOSE the algorithm:
   - Shortest path unweighted? -> BFS
   - Shortest path weighted? -> Dijkstra's / Bellman-Ford
   - Cycle detection? -> DFS or Kahn's
   - Topological order? -> Kahn's or DFS postorder
   - MST? -> Kruskal's or Prim's
   - All pairs shortest? -> Floyd-Warshall

3. IMPLEMENT carefully:
   - Mark visited BEFORE enqueueing (BFS)
   - Handle disconnected components
   - Watch for cycles in directed graphs
   - Check for negative weights before Dijkstra's

4. TEST with edge cases:
   - Empty graph
   - Single vertex
   - Disconnected graph
   - Self-loops
   - Negative cycles
```

---

*Practice these problems until the patterns become second nature. Every graph problem is a variation of these fundamentals.*

**Back to [Graph README](./README.md)**
