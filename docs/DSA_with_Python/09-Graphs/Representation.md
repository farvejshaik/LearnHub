# Graph Representation

> Learn the building blocks of graph theory—vertices, edges, and the two fundamental ways to represent graphs in code.

**Phase:** 3 - Trees & Graphs | **Time:** 2h

[Back to Index](../README.md) | [Previous: README](./README.md) | [Next: BFS](./BFS.md)

---

## Table of Contents

1. [What is a Graph?](#1-what-is-a-graph)
2. [Directed vs Undirected](#2-directed-vs-undirected)
3. [Weighted vs Unweighted](#3-weighted-vs-unweighted)
4. [Key Terminology](#4-key-terminology)
5. [Adjacency Matrix](#5-adjacency-matrix)
6. [Adjacency List](#6-adjacency-list)
7. [Python Implementation](#7-python-implementation)
8. [Comparison: Matrix vs List](#8-comparison-matrix-vs-list)
9. [Edge List Representation](#9-edge-list-representation)
10. [When to Use Which](#10-when-to-use-which)

---

## 1. What is a Graph?

A graph is a collection of **vertices** (nodes) connected by **edges** (links). Formally, a graph G is defined as:

```
G = (V, E)

V = set of vertices
E = set of edges
```

### Visual Example

```
A simple graph with 5 vertices and 6 edges:

    A ─── B
    │   ╱ │
    │  ╱  │
    │ ╱   │
    C ─── D
     ╲   ╱
      ╲ ╱
       E

V = {A, B, C, D, E}
E = {(A,B), (A,C), (B,C), (B,D), (C,D), (C,E), (D,E)}
```

### Real-World Analogy

Think of a graph like a road map:
- **Vertices** = cities
- **Edges** = roads connecting cities
- **Weights** (optional) = distance or travel time between cities

---

## 2. Directed vs Undirected

### Undirected Graph

Edges have **no direction**. If A connects to B, then B connects to A.

```
Undirected Graph:

    A ─── B
    │   ╱
    │  ╱
    C ─── D

Edges:
  A — B  means  B — A  (bidirectional)
  A — C  means  C — A
  B — C  means  C — B
  C — D  means  D — C
```

**Use cases:** Social networks (friendship is mutual), road networks (two-way streets)

### Directed Graph (Digraph)

Edges have **direction**. If A → B, it doesn't mean B → A.

```
Directed Graph:

    A ──→ B
    ↑   ↙
    │  ↙
    C ──→ D

Edges:
  A → B  (A points to B, not reverse)
  C → A  (C points to A, not reverse)
  B → C  (B points to C, not reverse)
  C → D  (C points to D, not reverse)
```

**Use cases:** Twitter follow graph (A follows B doesn't mean B follows A), web links, task dependencies

### Degree in Directed Graphs

```
In-degree:  Number of edges pointing TO a vertex
Out-degree: Number of edges pointing FROM a vertex

    A ──→ B
    ↑     │
    │     ↓
    C ←── D

In-degree:   A=1, B=1, C=2, D=1
Out-degree:  A=1, B=1, C=1, D=1
```

---

## 3. Weighted vs Unweighted

### Unweighted Graph

All edges are equal—no cost associated with traversal.

```
Unweighted:

    A ─── B
    │   ╱
    │  ╱
    C ─── D

Each edge has the same "cost" = 1
```

### Weighted Graph

Each edge has an associated **weight** (cost, distance, capacity).

```
Weighted:

    A ──5── B
    │      ╱
    3    2
    │  ╱
    C ──8── D

Edge weights: (A,B)=5, (A,C)=3, (B,C)=2, (C,D)=8
```

**Use cases:** Road networks (distance), flight routes (price), network bandwidth

---

## 4. Key Terminology

```
┌────────────────────┬─────────────────────────────────────────────┐
│ Term               │ Definition                                  │
├────────────────────┼─────────────────────────────────────────────┤
│ Vertex (Node)      │ A point in the graph                        │
│ Edge (Link)        │ A connection between two vertices           │
│ Adjacent           │ Two vertices connected by an edge           │
│ Path               │ Sequence of vertices connected by edges     │
│ Simple Path        │ Path with no repeated vertices              │
│ Cycle              │ Path that starts and ends at same vertex    │
│ Connected          │ Path exists between every pair of vertices  │
│ Strongly Connected │ Every vertex reachable from every other     │
│                    │ (in directed graphs)                        │
│ Component          │ Maximal connected subgraph                  │
│ DAG                │ Directed Acyclic Graph (no cycles)          │
│ Tree               │ Connected acyclic graph with V-1 edges      │
│ Subgraph           │ Graph formed from a subset of vertices/edges│
│ Complete Graph     │ Every pair of vertices has an edge          │
│ Sparse Graph       │ Few edges: E ≈ O(V)                        │
│ Dense Graph        │ Many edges: E ≈ O(V²)                      │
└────────────────────┴─────────────────────────────────────────────┘
```

### Complete Graph

```
Every vertex connected to every other vertex:

    A ─── B
    │╲  ╱ │
    │ ╲╱  │
    │ ╱╲  │
    │╱  ╲ │
    C ─── D

Edges in complete graph: V × (V-1) / 2
For V=4: 4 × 3 / 2 = 6 edges
```

---

## 5. Adjacency Matrix

A 2D array where `matrix[i][j] = 1` (or weight) if there's an edge from vertex i to vertex j.

### Example

```
Graph:
    A ─── B
    │   ╱
    │  ╱
    C ─── D

Vertices: A=0, B=1, C=2, D=3

Adjacency Matrix:
     A  B  C  D
  A [0, 1, 1, 0]
  B [1, 0, 1, 1]
  C [1, 1, 0, 1]
  D [0, 1, 1, 0]

matrix[A][B] = 1  (edge exists)
matrix[A][D] = 0  (no edge)
```

### Weighted Graph Matrix

```
Weighted Graph:
    A ──5── B
    │      ╱
    3    2
    │  ╱
    C ──8── D

Adjacency Matrix (0 = no edge):
     A  B  C  D
  A [0, 5, 3, 0]
  B [5, 0, 2, 0]
  C [3, 2, 0, 8]
  D [0, 0, 8, 0]
```

### Properties

```
┌─────────────────────────────────────────────────────┐
│ Adjacency Matrix Properties                         │
├─────────────────────────────────────────────────────┤
│ Space:        O(V²) — always, regardless of edges   │
│ Check edge:   O(1)  — just lookup matrix[i][j]     │
│ Get neighbors: O(V) — scan entire row               │
│ Add edge:     O(1)  — set matrix[i][j] = 1         │
│ Remove edge:  O(1)  — set matrix[i][j] = 0         │
│ Undirected:   Matrix is symmetric                    │
└─────────────────────────────────────────────────────┘
```

---

## 6. Adjacency List

A dictionary (or array of lists) where each vertex maps to a list of its neighbors.

### Example

```
Graph:
    A ─── B
    │   ╱
    │  ╱
    C ─── D

Adjacency List:
  A → [B, C]
  B → [A, C, D]
  C → [A, B, D]
  D → [B, C]
```

### Weighted Graph List

```
Weighted Graph:
    A ──5── B
    │      ╱
    3    2
    │  ╱
    C ──8── D

Adjacency List (with weights):
  A → [(B, 5), (C, 3)]
  B → [(A, 5), (C, 2)]
  C → [(A, 3), (B, 2), (D, 8)]
  D → [(C, 8)]
```

### Properties

```
┌─────────────────────────────────────────────────────┐
│ Adjacency List Properties                           │
├─────────────────────────────────────────────────────┤
│ Space:        O(V + E) — proportional to edges      │
│ Check edge:   O(degree) — scan neighbor list        │
│ Get neighbors: O(degree) — direct access             │
│ Add edge:     O(1)  — append to list                │
│ Remove edge:  O(degree) — search and remove         │
│ Better for:   Sparse graphs (E << V²)              │
└─────────────────────────────────────────────────────┘
```

---

## 7. Python Implementation

### Class-Based Implementation

```python
from __future__ import annotations
from typing import TypeAlias

Weight: TypeAlias = int | float


class Graph:
    """Graph representation supporting both directed and undirected graphs."""

    def __init__(self, directed: bool = False, weighted: bool = False) -> None:
        self.directed = directed
        self.weighted = weighted
        self.adjacency_list: dict[str, list[tuple[str, Weight]]] = {}
        self.vertices: set[str] = set()

    def add_vertex(self, vertex: str) -> None:
        """Add a vertex to the graph."""
        if vertex not in self.vertices:
            self.vertices.add(vertex)
            self.adjacency_list[vertex] = []

    def add_edge(
        self, source: str, destination: str, weight: Weight = 1
    ) -> None:
        """Add an edge between two vertices."""
        self.add_vertex(source)
        self.add_vertex(destination)

        self.adjacency_list[source].append((destination, weight))

        if not self.directed:
            self.adjacency_list[destination].append((source, weight))

    def remove_edge(self, source: str, destination: str) -> None:
        """Remove an edge between two vertices."""
        if source in self.adjacency_list:
            self.adjacency_list[source] = [
                (d, w) for d, w in self.adjacency_list[source] if d != destination
            ]

        if not self.directed and destination in self.adjacency_list:
            self.adjacency_list[destination] = [
                (d, w) for d, w in self.adjacency_list[destination] if d != source
            ]

    def get_neighbors(self, vertex: str) -> list[tuple[str, Weight]]:
        """Get all neighbors of a vertex."""
        return self.adjacency_list.get(vertex, [])

    def get_vertices(self) -> set[str]:
        """Get all vertices."""
        return self.vertices.copy()

    def has_edge(self, source: str, destination: str) -> bool:
        """Check if an edge exists between two vertices."""
        if source not in self.adjacency_list:
            return False
        return any(d == destination for d, _ in self.adjacency_list[source])

    def vertex_count(self) -> int:
        """Return number of vertices."""
        return len(self.vertices)

    def edge_count(self) -> int:
        """Return number of edges."""
        total = sum(len(neighbors) for neighbors in self.adjacency_list.values())
        return total if self.directed else total // 2

    def get_degree(self, vertex: str) -> int:
        """Get degree of a vertex."""
        return len(self.adjacency_list.get(vertex, []))

    def display(self) -> None:
        """Print the adjacency list."""
        for vertex in sorted(self.adjacency_list):
            neighbors = self.adjacency_list[vertex]
            if self.weighted:
                neighbor_strs = [f"{d}({w})" for d, w in neighbors]
            else:
                neighbor_strs = [d for d, _ in neighbors]
            print(f"  {vertex} → {', '.join(neighbor_strs)}")

    def __repr__(self) -> str:
        lines = ["Graph:"]
        for vertex in sorted(self.adjacency_list):
            neighbors = self.adjacency_list[vertex]
            if self.weighted:
                neighbor_strs = [f"{d}({w})" for d, w in neighbors]
            else:
                neighbor_strs = [d for d, _ in neighbors]
            lines.append(f"  {vertex} → {', '.join(neighbor_strs)}")
        return "\n".join(lines)
```

### Matrix-Based Implementation

```python
class MatrixGraph:
    """Graph using adjacency matrix representation."""

    def __init__(self, vertices: list[str], directed: bool = False) -> None:
        self.vertices = vertices
        self.directed = directed
        self.vertex_to_index = {v: i for i, v in enumerate(vertices)}
        self.index_to_vertex = {i: v for i, v in enumerate(vertices)}
        n = len(vertices)
        self.matrix: list[list[int]] = [[0] * n for _ in range(n)]

    def add_edge(self, source: str, destination: str, weight: int = 1) -> None:
        """Add an edge between two vertices."""
        i = self.vertex_to_index[source]
        j = self.vertex_to_index[destination]
        self.matrix[i][j] = weight
        if not self.directed:
            self.matrix[j][i] = weight

    def remove_edge(self, source: str, destination: str) -> None:
        """Remove an edge between two vertices."""
        i = self.vertex_to_index[source]
        j = self.vertex_to_index[destination]
        self.matrix[i][j] = 0
        if not self.directed:
            self.matrix[j][i] = 0

    def has_edge(self, source: str, destination: str) -> bool:
        """Check if an edge exists."""
        i = self.vertex_to_index[source]
        j = self.vertex_to_index[destination]
        return self.matrix[i][j] != 0

    def get_neighbors(self, vertex: str) -> list[str]:
        """Get all neighbors of a vertex."""
        i = self.vertex_to_index[vertex]
        return [
            self.index_to_vertex[j]
            for j in range(len(self.vertices))
            if self.matrix[i][j] != 0
        ]

    def get_weight(self, source: str, destination: str) -> int:
        """Get edge weight."""
        i = self.vertex_to_index[source]
        j = self.vertex_to_index[destination]
        return self.matrix[i][j]

    def display(self) -> None:
        """Print the matrix with labels."""
        header = "     " + "  ".join(f"{v:>3}" for v in self.vertices)
        print(header)
        for i, vertex in enumerate(self.vertices):
            row = "  ".join(f"{self.matrix[i][j]:>3}" for j in range(len(self.vertices)))
            print(f"{vertex}  [{row}]")
```

---

## 8. Comparison: Matrix vs List

```
┌──────────────────────┬──────────────────┬──────────────────┐
│ Operation            │ Adjacency Matrix │ Adjacency List   │
├──────────────────────┼──────────────────┼──────────────────┤
│ Space                │ O(V²)            │ O(V + E)         │
│ Check if edge exists │ O(1)             │ O(degree)        │
│ Find all neighbors   │ O(V)             │ O(degree)        │
│ Add edge             │ O(1)             │ O(1)             │
│ Remove edge          │ O(1)             │ O(degree)        │
│ Add vertex           │ O(V²) *          │ O(1)             │
│ Remove vertex        │ O(V²)            │ O(V + E)         │
├──────────────────────┼──────────────────┼──────────────────┤
│ Best for             │ Dense graphs     │ Sparse graphs    │
│                      │ (E ≈ V²)        │ (E << V²)       │
└──────────────────────┴──────────────────┴──────────────────┘

* Adding a vertex to matrix requires resizing the entire matrix
```

### Space Comparison Example

```
Graph with V=1000 vertices:

Dense graph (E = 500,000):
  Matrix: 1000 × 1000 = 1,000,000 entries
  List:   1000 + 1,000,000 = ~1,001,000 entries
  Winner: Similar (matrix slightly better for cache)

Sparse graph (E = 2,000):
  Matrix: 1000 × 1000 = 1,000,000 entries (mostly zeros!)
  List:   1000 + 4,000 = ~5,000 entries
  Winner: Adjacency list (200x less memory!)
```

---

## 9. Edge List Representation

A simple list of all edges. Useful for algorithms like Kruskal's MST.

```
Graph:
    A ──5── B
    │      ╱
    3    2
    │  ╱
    C ──8── D

Edge List:
  [(A, B, 5), (A, C, 3), (B, C, 2), (C, D, 8)]

Format: (source, destination, weight)
```

```python
Edge: TypeAlias = tuple[str, str, Weight]


class EdgeListGraph:
    """Graph using edge list representation."""

    def __init__(self, directed: bool = False) -> None:
        self.edges: list[Edge] = []
        self.vertices: set[str] = set()
        self.directed = directed

    def add_edge(self, source: str, destination: str, weight: Weight = 1) -> None:
        """Add an edge."""
        self.edges.append((source, destination, weight))
        self.vertices.add(source)
        self.vertices.add(destination)

    def get_edges(self) -> list[Edge]:
        """Get all edges."""
        return self.edges.copy()

    def get_vertices(self) -> set[str]:
        """Get all vertices."""
        return self.vertices.copy()

    def has_edge(self, source: str, destination: str) -> bool:
        """Check if edge exists - O(E)."""
        return any(
            s == source and d == destination
            for s, d, _ in self.edges
        )

    def get_neighbors(self, vertex: str) -> list[str]:
        """Get neighbors - O(E)."""
        neighbors = []
        for s, d, _ in self.edges:
            if s == vertex:
                neighbors.append(d)
            elif not self.directed and d == vertex:
                neighbors.append(s)
        return neighbors
```

---

## 10. When to Use Which

### Use Adjacency Matrix When:

```
✓ Graph is dense (E close to V²)
✓ Need frequent edge weight lookups O(1)
✓ Memory is not a constraint
✓ Working with weighted graphs where weights change often
✓ Implementing Floyd-Warshall (all-pairs shortest path)
```

### Use Adjacency List When:

```
✓ Graph is sparse (E << V²)  ← MOST COMMON
✓ Need to iterate over neighbors frequently
✓ Memory is a concern
✓ Implementing BFS/DFS (most graph algorithms)
✓ Dynamic graph (frequent vertex/edge additions)
```

### Use Edge List When:

```
✓ Need to sort edges by weight (Kruskal's MST)
✓ Simple representation for small graphs
✓ Algorithm processes edges in sorted order
✓ Don't need frequent neighbor lookups
```

### Decision Flowchart

```
Need to check specific edge frequently?
  ├─ YES → Adjacency Matrix
  └─ NO
      ├─ Graph is dense? → Adjacency Matrix
      └─ Graph is sparse?
          ├─ Need neighbor iteration? → Adjacency List
          └─ Sort edges by weight? → Edge List
```

---

## Quick Reference

```
┌────────────────────┬──────────────┬──────────────┬──────────┐
│ Representation     │ Space        │ Edge Check   │ Best For │
├────────────────────┼──────────────┼──────────────┼──────────┤
│ Adjacency Matrix   │ O(V²)        │ O(1)         │ Dense    │
│ Adjacency List     │ O(V + E)     │ O(degree)    │ Sparse   │
│ Edge List          │ O(E)         │ O(E)         │ Sorting  │
└────────────────────┴──────────────┴──────────────┴──────────┘

Key insight: Most real-world graphs are SPARSE.
Social network: You have ~500 friends, not 1 billion.
Road network: Each intersection connects to ~4 roads.
Default choice: Adjacency List.
```

---

**Next: [BFS - Breadth-First Search](./BFS.md) →**
