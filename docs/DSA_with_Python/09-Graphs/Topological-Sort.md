# Topological Sort

> Order vertices in a DAG so that every edge goes from earlier to later. Essential for task scheduling, build systems, and dependency resolution.

**Phase:** 3 - Trees & Graphs | **Time:** 2h

[Back to Index](../README.md) | [Previous: MST](./MST.md) | [Next: Problems](./Problems.md)

---

## Table of Contents

1. [What is Topological Sort?](#1-what-is-topological-sort)
2. [Kahn's Algorithm (BFS)](#2-kahns-algorithm-bfs)
3. [DFS-Based Approach](#3-dfs-based-approach)
4. [Step-by-Step Walkthrough](#4-step-by-step-walkthrough)
5. [Python Implementation](#5-python-implementation)
6. [Applications](#6-applications)
7. [Detecting Cycles](#7-detecting-cycles)

---

## 1. What is Topological Sort?

Topological sort produces a **linear ordering** of vertices in a **Directed Acyclic Graph (DAG)** such that for every directed edge (u, v), vertex u comes before v in the ordering.

```
DAG:
    CS101 --> CS201 --> CS301
    |         ^
    +---> CS102

Valid topological orders:
  CS101, CS102, CS201, CS301  (CS101 before CS201, CS101 before CS102)
  CS101, CS201, CS102, CS301  (CS101 before CS201, CS101 before CS102)

Invalid orders:
  CS201, CS101, CS102, CS301  (CS201 before CS101, but edge CS101->CS201)
  CS102, CS201, CS101, CS301  (CS201 before CS101, but edge CS101->CS201)
```

### Key Properties

```
Topological Sort Properties:
- Only exists for DAGs (Directed Acyclic Graphs)
- May not be unique (multiple valid orderings possible)
- All edges point "forward" in the ordering
- Equivalent to DFS postorder, reversed
- Linear ordering: one sequence covering all vertices
```

---

## 2. Kahn's Algorithm (BFS)

Kahn's algorithm uses **in-degree** tracking to find vertices with no prerequisites.

```
Algorithm:
  1. Compute in-degree for all vertices
  2. Add all vertices with in-degree 0 to a queue
  3. While queue is not empty:
     a. Dequeue vertex u
     b. Add u to result
     c. For each neighbor v of u:
        - Decrease in-degree of v by 1
        - If in-degree of v becomes 0, enqueue v
  4. If result has all vertices: valid topological order
     If result is missing vertices: graph has a cycle
```

### In-Degree Concept

```
Graph:
    A --> B --> D
    |     ^
    +---> C

In-degrees:
  A: 0 (no edges point to A)
  B: 2 (edges from A and C)
  C: 1 (edge from A)
  D: 1 (edge from B)

Vertices with in-degree 0: [A] <- Start here!
```

---

## 3. DFS-Based Approach

Topological sort using DFS is simply the **reverse of postorder traversal**.

```
DFS from vertex with no incoming edges:

Postorder: Process vertex after all descendants
Reverse postorder: Vertex appears before its descendants

This matches topological ordering!
```

### Why Reverse Postorder Works

```
Graph:
    A --> B --> D
    |     ^
    +---> C

DFS from A:
  Visit A -> B -> D (dead end)
  Postorder: D
  Backtrack to B (done)
  Postorder: D, B
  Backtrack to A, visit C
  Postorder: D, B, C
  Backtrack to A (done)
  Postorder: D, B, C, A

Reverse postorder: A, C, B, D

Check edges:
  A->B: A before B
  A->C: A before C
  B->D: B before D
  C->B: C before B

Valid topological order!
```

---

## 4. Step-by-Step Walkthrough

### Kahn's Algorithm

```
Graph:
    0 --> 1 --> 3
    |     ^
    +---> 2

Adjacency List:
  0 -> [1, 2]
  1 -> [3]
  2 -> [1]
  3 -> []

In-degrees: 0=0, 1=2, 2=1, 3=1

Step | Queue   | In-Degree After    | Result
-----+---------+--------------------+--------
Init | [0]     | 0:0, 1:2, 2:1, 3:1| []
  1  | [1,2]   | 0:0, 1:1, 2:0, 3:1| [0]
  2  | [2]     | 0:0, 1:0, 2:0, 3:1| [0, 1]
  3  | [3]     | 0:0, 1:0, 2:0, 3:0| [0, 1, 2]
  4  | []      | all 0              | [0, 1, 2, 3]

Result: [0, 1, 2, 3]
```

### DFS Approach

```
Graph:
    0 --> 1 --> 3
    |     ^
    +---> 2

DFS from 0:
  dfs(0):
    dfs(1):
      dfs(3):
        return
      postorder: [3]
      return
    postorder: [3, 1]
    dfs(2):
      dfs(1): visited, skip
      return
    postorder: [3, 1, 2]
    return
  postorder: [3, 1, 2, 0]

Reverse: [0, 2, 1, 3]

Check edges:
  0->1: 0 before 1
  0->2: 0 before 2
  1->3: 1 before 3
  2->1: 2 before 1

Valid!
```

---

## 5. Python Implementation

### Kahn's Algorithm (BFS)

```python
from collections import deque


def topological_sort_kahn(
    graph: dict[str, list[str]],
) -> list[str]:
    """Kahn's algorithm for topological sort."""
    in_degree: dict[str, int] = {v: 0 for v in graph}
    for vertex in graph:
        for neighbor in graph[vertex]:
            in_degree[neighbor] = in_degree.get(neighbor, 0) + 1

    queue: deque[str] = deque()
    for vertex in graph:
        if in_degree[vertex] == 0:
            queue.append(vertex)

    result: list[str] = []

    while queue:
        vertex = queue.popleft()
        result.append(vertex)

        for neighbor in graph[vertex]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    if len(result) != len(graph):
        raise ValueError("Graph has a cycle")

    return result


graph: dict[str, list[str]] = {
    "CS101": ["CS201", "CS102"],
    "CS102": ["CS202"],
    "CS201": ["CS301"],
    "CS202": ["CS301"],
    "CS301": [],
}

print(topological_sort_kahn(graph))
```

### DFS-Based Topological Sort

```python
def topological_sort_dfs(
    graph: dict[str, list[str]],
) -> list[str]:
    """Topological sort using DFS (reverse postorder)."""
    visited: set[str] = set()
    order: list[str] = []

    def _dfs(vertex: str) -> None:
        visited.add(vertex)
        for neighbor in graph[vertex]:
            if neighbor not in visited:
                _dfs(neighbor)
        order.append(vertex)

    for vertex in graph:
        if vertex not in visited:
            _dfs(vertex)

    order.reverse()
    return order
```

### Detect Cycle Using Kahn's

```python
from collections import deque


def has_cycle(graph: dict[str, list[str]]) -> bool:
    """Detect cycle using Kahn's algorithm."""
    in_degree: dict[str, int] = {v: 0 for v in graph}
    for vertex in graph:
        for neighbor in graph[vertex]:
            in_degree[neighbor] = in_degree.get(neighbor, 0) + 1

    queue: deque[str] = deque()
    for vertex in graph:
        if in_degree[vertex] == 0:
            queue.append(vertex)

    count = 0
    while queue:
        vertex = queue.popleft()
        count += 1
        for neighbor in graph[vertex]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    return count != len(graph)


# Example: graph with cycle
cyclic: dict[str, list[str]] = {
    "A": ["B"],
    "B": ["C"],
    "C": ["A"],  # Cycle: A->B->C->A
}

print(has_cycle(cyclic))  # True
```

---

## 6. Applications

### 1. Course Schedule

```python
from collections import deque


def can_finish(num_courses: int, prerequisites: list[list[int]]) -> bool:
    """Determine if all courses can be finished (no cycle in DAG)."""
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


# Example
print(can_finish(2, [[1, 0]]))  # True: 0->1
print(can_finish(2, [[1, 0], [0, 1]]))  # False: cycle
```

### 2. Course Schedule II (Return Order)

```python
from collections import deque


def find_order(num_courses: int, prerequisites: list[list[int]]) -> list[int]:
    """Return course order, or empty if impossible."""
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


# Example
print(find_order(4, [[1, 0], [2, 0], [3, 1], [3, 2]]))
# [0, 1, 2, 3] or [0, 2, 1, 3]
```

### 3. Task Scheduling with Deadlines

```python
from collections import deque


def schedule_tasks(
    tasks: list[str],
    dependencies: list[tuple[str, str]],
    deadlines: dict[str, int],
) -> list[str] | None:
    """Schedule tasks respecting dependencies and deadlines."""
    graph: dict[str, list[str]] = {t: [] for t in tasks}
    in_degree: dict[str, int] = {t: 0 for t in tasks}

    for prereq, task in dependencies:
        graph[prereq].append(task)
        in_degree[task] += 1

    queue: deque[str] = deque()
    for task in tasks:
        if in_degree[task] == 0:
            queue.append(task)

    schedule: list[str] = []
    time_slot = 0

    while queue:
        task = queue.popleft()
        time_slot += 1

        if time_slot > deadlines.get(task, float("inf")):
            return None  # Cannot meet deadline

        schedule.append(task)

        for next_task in graph[task]:
            in_degree[next_task] -= 1
            if in_degree[next_task] == 0:
                queue.append(next_task)

    if len(schedule) != len(tasks):
        return None  # Cycle exists

    return schedule


# Example
tasks = ["A", "B", "C", "D"]
deps = [("A", "B"), ("A", "C"), ("B", "D"), ("C", "D")]
deadlines = {"A": 1, "B": 2, "C": 3, "D": 4}

print(schedule_tasks(tasks, deps, deadlines))
# ['A', 'B', 'C', 'D'] or ['A', 'C', 'B', 'D']
```

### 4. Alien Dictionary

```python
from collections import deque


def alien_order(words: list[str]) -> str:
    """Determine character order from sorted alien dictionary."""
    # Build graph from adjacent words
    graph: dict[str, set[str]] = {c: set() for word in words for c in word}

    for i in range(len(words) - 1):
        w1, w2 = words[i], words[i + 1]
        min_len = min(len(w1), len(w2))

        if len(w1) > len(w2) and w1[:min_len] == w2[:min_len]:
            return ""  # Invalid: longer word before shorter

        for j in range(min_len):
            if w1[j] != w2[j]:
                graph[w1[j]].add(w2[j])
                break

    # Kahn's algorithm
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

    if len(order) != len(graph):
        return ""  # Cycle

    return "".join(order)


# Example
print(alien_order(["wrt", "wrf", "er", "ett", "rftt"]))
# "wertf"
```

### 5. Build System (Makefile-style)

```python
from collections import deque


def build_order(
    targets: dict[str, list[str]],
) -> list[str]:
    """Determine build order for targets with dependencies."""
    all_targets = set(targets.keys())
    for deps in targets.values():
        all_targets.update(deps)

    graph: dict[str, list[str]] = {t: [] for t in all_targets}
    in_degree: dict[str, int] = {t: 0 for t in all_targets}

    for target, deps in targets.items():
        for dep in deps:
            graph[dep].append(target)
            in_degree[target] += 1

    queue: deque[str] = deque()
    for t in all_targets:
        if in_degree[t] == 0:
            queue.append(t)

    order: list[str] = []
    while queue:
        t = queue.popleft()
        order.append(t)
        for dependent in graph[t]:
            in_degree[dependent] -= 1
            if in_degree[dependent] == 0:
                queue.append(dependent)

    if len(order) != len(all_targets):
        raise ValueError("Circular dependency detected")

    return order


# Example: Build system
targets = {
    "app": ["lib.o", "main.o"],
    "lib.o": ["lib.c"],
    "main.o": ["main.c", "lib.h"],
}

print(build_order(targets))
# ['lib.c', 'main.c', 'lib.h', 'lib.o', 'main.o', 'app']
```

---

## 7. Detecting Cycles

### Using Kahn's Algorithm

```python
from collections import deque


def detect_cycle_kahn(graph: dict[str, list[str]]) -> list[str] | None:
    """Detect cycle using Kahn's. Returns cycle vertices or None."""
    in_degree: dict[str, int] = {v: 0 for v in graph}
    for vertex in graph:
        for neighbor in graph[vertex]:
            in_degree[neighbor] = in_degree.get(neighbor, 0) + 1

    queue: deque[str] = deque()
    for vertex in graph:
        if in_degree[vertex] == 0:
            queue.append(vertex)

    processed = 0
    while queue:
        vertex = queue.popleft()
        processed += 1
        for neighbor in graph[vertex]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    if processed == len(graph):
        return None  # No cycle

    # Vertices not processed are part of cycle
    return [v for v in graph if in_degree[v] > 0]
```

### Using DFS

```python
def detect_cycle_dfs(graph: dict[str, list[str]]) -> list[str] | None:
    """Detect cycle using DFS. Returns cycle vertices or None."""
    WHITE, GRAY, BLACK = 0, 1, 2
    color: dict[str, int] = {v: WHITE for v in graph}
    parent: dict[str, str | None] = {}

    def _dfs(vertex: str) -> list[str] | None:
        color[vertex] = GRAY

        for neighbor in graph[vertex]:
            if color[neighbor] == GRAY:
                # Found cycle - reconstruct
                cycle = [neighbor, vertex]
                current = vertex
                while current != neighbor:
                    current = parent.get(current, "")
                    if current == "":
                        break
                    cycle.append(current)
                cycle.reverse()
                return cycle

            if color[neighbor] == WHITE:
                parent[neighbor] = vertex
                result = _dfs(neighbor)
                if result:
                    return result

        color[vertex] = BLACK
        return None

    for vertex in graph:
        if color[vertex] == WHITE:
            result = _dfs(vertex)
            if result:
                return result

    return None
```

---

## Quick Reference

```
Topological Sort Summary:
- Only works on DAGs (no cycles)
- Kahn's (BFS): Uses in-degree, detects cycles naturally
- DFS: Reverse postorder, simpler implementation
- Time: O(V + E) for both
- Space: O(V)

Applications:
- Course prerequisites
- Task scheduling
- Build systems
- Package managers
- Spreadsheet cell evaluation
- Compiler dependency resolution
```

```
Kahn's vs DFS:

Kahn's (BFS):                    DFS:
- Processes vertices with        - Goes deep first
  no dependencies first          - Uses recursion/stack
- Detects cycles naturally       - Need extra check for cycles
- More intuitive for scheduling  - More intuitive for ordering
- Can stop early if cycle found  - Must traverse entire graph
```

---

**Next: [Graph Problems](./Problems.md) ->**
