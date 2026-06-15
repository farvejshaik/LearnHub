# Phase 3: Trees & Graphs - Graphs

> Master graph theory and algorithms. Graphs model relationships—social networks, maps, dependencies—and graph algorithms solve some of the most important problems in computer science.

**Phase:** 3 - Trees & Graphs | **Time:** 18h

[Back to Index](../README.md) | [Next: Graph Representation](./Representation.md)

---

## Overview

Graphs are the most versatile data structure in computer science. While trees represent hierarchical relationships, graphs represent **any** relationship between entities. From social networks to GPS navigation, from compilers to social media feeds—graphs are everywhere.

By the end of this phase, you will:
- Represent graphs using adjacency matrices and lists
- Traverse graphs using BFS and DFS
- Find shortest paths with Dijkstra's, Bellman-Ford, and Floyd-Warshall
- Compute minimum spanning trees with Kruskal's and Prim's
- Perform topological sorting for dependency resolution
- Solve 9 classic graph problems

---

## Prerequisites

- **Phase 1:** Python proficiency, time/space complexity analysis
- **Phase 2:** Basic data structures (lists, stacks, queues, hash maps)
- **Phase 3 (Trees):** Tree traversal concepts (helpful but not required)
- Python 3.13+ installed
- Comfortable with recursion

---

## Files in This Phase

| # | File | Description | Time |
|---|------|-------------|------|
| 1 | [Representation.md](./Representation.md) | Graph fundamentals, directed/undirected, weighted/unweighted, adjacency matrix vs list | 2h |
| 2 | [BFS.md](./BFS.md) | Breadth-first search, level-order traversal, shortest path in unweighted graphs | 3h |
| 3 | [DFS.md](./DFS.md) | Depth-first search, cycle detection, connected components, topological sort | 3h |
| 4 | [Shortest-Path.md](./Shortest-Path.md) | Dijkstra's, Bellman-Ford, Floyd-Warshall algorithms | 4h |
| 5 | [MST.md](./MST.md) | Minimum spanning trees, Kruskal's and Prim's algorithms | 3h |
| 6 | [Topological-Sort.md](./Topological-Sort.md) | Kahn's algorithm, DFS-based sort, task scheduling | 2h |
| 7 | [Problems.md](./Problems.md) | 9 practice problems: easy, medium, hard | 3h |

**Total estimated time: 20 hours** (including practice)

---

## When to Use Graphs

```
┌─────────────────────────┬────────────────────────────────────────┐
│ Problem Type            │ Graph Application                      │
├─────────────────────────┼────────────────────────────────────────┤
│ Social networks         │ Users = nodes, friendships = edges     │
│ GPS / Maps              │ Intersections = nodes, roads = edges   │
│ Dependency resolution   │ Tasks = nodes, prerequisites = edges   │
│ Web crawling            │ Pages = nodes, links = edges           │
│ Network routing         │ Routers = nodes, connections = edges   │
│ File systems            │ Directories = nodes, paths = edges     │
│ Task scheduling         │ Jobs = nodes, dependencies = edges     │
│ Recommendation engines  │ Users/items = nodes, interactions      │
└─────────────────────────┴────────────────────────────────────────┘
```

---

## Graph Terminology Quick Reference

```
Graph G = (V, E)
  V = set of vertices (nodes)
  E = set of edges (connections)

Directed graph:    A → B  (one-way)
Undirected graph:  A — B  (two-way)

Weighted:          A —5— B  (edge has cost)
Unweighted:        A — B    (no cost)

Degree:            Number of edges connected to a vertex
  In-degree:       Edges pointing TO a vertex
  Out-degree:      Edges pointing FROM a vertex

Path:              Sequence of vertices connected by edges
Cycle:             Path that starts and ends at same vertex
Connected graph:   Path exists between every pair of vertices
```

---

## Complexity Cheat Sheet

```
┌──────────────────────┬───────────────┬───────────────┐
│ Algorithm            │ Time          │ Space         │
├──────────────────────┼───────────────┼───────────────┤
│ BFS                  │ O(V + E)      │ O(V)          │
│ DFS                  │ O(V + E)      │ O(V)          │
│ Dijkstra's           │ O((V+E) logV) │ O(V)          │
│ Bellman-Ford         │ O(V × E)      │ O(V)          │
│ Floyd-Warshall       │ O(V³)         │ O(V²)         │
│ Kruskal's            │ O(E log E)    │ O(V)          │
│ Prim's               │ O((V+E) logV) │ O(V)          │
│ Topological Sort     │ O(V + E)      │ O(V)          │
└──────────────────────┴───────────────┴───────────────┘
```

---

## Learning Outcomes

After completing this phase, you should be able to:

### Representation
- [ ] Choose between adjacency matrix and adjacency list
- [ ] Implement graph representations in Python
- [ ] Convert between representations
- [ ] Calculate space complexity for each representation

### Traversal
- [ ] Implement BFS and DFS iteratively
- [ ] Use BFS for level-order processing
- [ ] Use DFS for path finding and cycle detection
- [ ] Identify connected components

### Algorithms
- [ ] Implement Dijkstra's algorithm with a min-heap
- [ ] Detect negative cycles with Bellman-Ford
- [ ] Find all-pairs shortest paths with Floyd-Warshall
- [ ] Compute MSTs with Kruskal's and Prim's
- [ ] Perform topological sorting on DAGs

### Problem Solving
- [ ] Model real-world problems as graphs
- [ ] Select the right algorithm for the problem
- [ ] Solve classic graph problems from interviews
- [ ] Analyze time and space complexity of graph algorithms

---

## How to Use These Files

1. **Read sequentially** — each file builds on the previous one
2. **Draw the diagrams** — sketch graphs on paper while learning
3. **Run the code** — type every example yourself; don't copy-paste
4. **Trace the algorithms** — step through BFS/DFS by hand on small graphs
5. **Do the problems** — the 9 problems in Problems.md cover all major patterns

---

## What's Next?

After completing the graph algorithms, move on to **Phase 4: Greedy Algorithms** where you'll learn optimization strategies that complement graph algorithms.

---

*Graphs are the Swiss Army knife of data structures. Master them, and you can model and solve almost anything.*
