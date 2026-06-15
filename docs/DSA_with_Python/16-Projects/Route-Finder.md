# Route Finder Project

> Build a pathfinding system using Dijkstra's and A* algorithms — the same logic behind Google Maps and GPS navigation.

## Project Overview

This project implements a route finding system that can:
- Find shortest paths between locations
- Support weighted graphs (distances, times, costs)
- Implement Dijkstra's algorithm
- Implement A* with heuristic functions
- Visualize paths on a grid
- Support multiple optimization criteria

## Features

```
Core Features:
├── Graph construction from adjacency list
├── Dijkstra's shortest path algorithm
├── A* pathfinding with heuristics
├── Path reconstruction
├── Multiple cost types (distance, time, fuel)
├── Grid-based map visualization
└── Edge weight queries

Advanced Features:
├── Bidirectional search
├── Contraction Hierarchies (simplified)
├── Real-time recalculation
├── Alternative routes (k-shortest paths)
└── Interactive grid editor
```

## Graph Representation

```python
from __future__ import annotations

import heapq
import math
from dataclasses import dataclass, field
from typing import Callable


@dataclass
class Edge:
    """Represents a weighted edge in the graph."""

    destination: str
    weight: float
    edge_type: str = "road"

    def __lt__(self, other: Edge) -> bool:
        return self.weight < other.weight


@dataclass
class Node:
    """Represents a node in the graph."""

    name: str
    x: float = 0.0
    y: float = 0.0
    edges: list[Edge] = field(default_factory=list)

    def add_edge(self, destination: str, weight: float) -> None:
        self.edges.append(Edge(destination=destination, weight=weight))


class Graph:
    """
    Weighted graph for route finding.

    Supports directed and undirected edges with arbitrary weights.
    """

    def __init__(self, directed: bool = False) -> None:
        self.nodes: dict[str, Node] = {}
        self.directed = directed

    def add_node(self, name: str, x: float = 0, y: float = 0) -> None:
        if name not in self.nodes:
            self.nodes[name] = Node(name=name, x=x, y=y)

    def add_edge(self, from_node: str, to_node: str, weight: float) -> None:
        self.add_node(from_node)
        self.add_node(to_node)
        self.nodes[from_node].add_edge(to_node, weight)
        if not self.directed:
            self.nodes[to_node].add_edge(from_node, weight)

    def get_neighbors(self, node: str) -> list[tuple[str, float]]:
        if node not in self.nodes:
            return []
        return [(e.destination, e.weight) for e in self.nodes[node].edges]

    def get_node(self, name: str) -> Node | None:
        return self.nodes.get(name)
```

## Dijkstra's Algorithm

```python
@dataclass
class PathResult:
    """Result of a pathfinding algorithm."""

    path: list[str]
    total_cost: float
    nodes_explored: int
    algorithm: str


class Dijkstra:
    """
    Dijkstra's algorithm for shortest path in weighted graphs.

    Time: O((V + E) log V)
    Space: O(V)
    """

    def find_shortest_path(
        self, graph: Graph, start: str, end: str
    ) -> PathResult | None:
        if start not in graph.nodes or end not in graph.nodes:
            return None

        # Priority queue: (cost, node_name)
        pq: list[tuple[float, str]] = [(0.0, start)]
        distances: dict[str, float] = {start: 0.0}
        previous: dict[str, str | None] = {start: None}
        visited: set[str] = set()
        nodes_explored = 0

        while pq:
            current_cost, current = heapq.heappop(pq)

            if current in visited:
                continue
            visited.add(current)
            nodes_explored += 1

            if current == end:
                return PathResult(
                    path=self._reconstruct_path(previous, end),
                    total_cost=current_cost,
                    nodes_explored=nodes_explored,
                    algorithm="Dijkstra",
                )

            for neighbor, weight in graph.get_neighbors(current):
                if neighbor in visited:
                    continue

                new_cost = current_cost + weight
                if new_cost < distances.get(neighbor, float("inf")):
                    distances[neighbor] = new_cost
                    previous[neighbor] = current
                    heapq.heappush(pq, (new_cost, neighbor))

        return None  # No path found

    def find_all_shortest_paths(
        self, graph: Graph, start: str
    ) -> dict[str, PathResult | None]:
        """Find shortest paths from start to all other nodes."""
        results = {}
        for node in graph.nodes:
            results[node] = self.find_shortest_path(graph, start, node)
        return results

    def _reconstruct_path(
        self, previous: dict[str, str | None], end: str
    ) -> list[str]:
        path = []
        current: str | None = end
        while current is not None:
            path.append(current)
            current = previous.get(current)
        path.reverse()
        return path
```

## A* Algorithm

```python
class AStar:
    """
    A* pathfinding with heuristic function.

    Time: O((V + E) log V) — but typically faster than Dijkstra
    Space: O(V)
    """

    def __init__(self, heuristic: Callable[[Node, Node], float] | None = None):
        self.heuristic = heuristic or self._default_heuristic

    def find_path(
        self, graph: Graph, start: str, end: str
    ) -> PathResult | None:
        if start not in graph.nodes or end not in graph.nodes:
            return None

        end_node = graph.nodes[end]

        # Priority queue: (f_cost, cost_so_far, node_name)
        pq: list[tuple[float, float, str]] = [(0.0, 0.0, start)]
        g_costs: dict[str, float] = {start: 0.0}
        previous: dict[str, str | None] = {start: None}
        visited: set[str] = set()
        nodes_explored = 0

        while pq:
            f_cost, g_cost, current = heapq.heappop(pq)

            if current in visited:
                continue
            visited.add(current)
            nodes_explored += 1

            if current == end:
                return PathResult(
                    path=self._reconstruct_path(previous, end),
                    total_cost=g_cost,
                    nodes_explored=nodes_explored,
                    algorithm="A*",
                )

            for neighbor, weight in graph.get_neighbors(current):
                if neighbor in visited:
                    continue

                new_g = g_cost + weight
                if new_g < g_costs.get(neighbor, float("inf")):
                    g_costs[neighbor] = new_g
                    previous[neighbor] = current

                    neighbor_node = graph.nodes[neighbor]
                    h = self.heuristic(neighbor_node, end_node)
                    f = new_g + h
                    heapq.heappush(pq, (f, new_g, neighbor))

        return None

    @staticmethod
    def _default_heuristic(node_a: Node, node_b: Node) -> float:
        """Euclidean distance heuristic."""
        return math.sqrt(
            (node_a.x - node_b.x) ** 2 + (node_a.y - node_b.y) ** 2
        )

    @staticmethod
    def manhattan_heuristic(node_a: Node, node_b: Node) -> float:
        """Manhattan distance (grid movement)."""
        return abs(node_a.x - node_b.x) + abs(node_a.y - node_b.y)

    @staticmethod
    def chebyshev_heuristic(node_a: Node, node_b: Node) -> float:
        """Chebyshev distance (8-directional grid)."""
        return max(abs(node_a.x - node_b.x), abs(node_a.y - node_b.y))

    def _reconstruct_path(
        self, previous: dict[str, str | None], end: str
    ) -> list[str]:
        path = []
        current: str | None = end
        while current is not None:
            path.append(current)
            current = previous.get(current)
        path.reverse()
        return path
```

## Grid Map Implementation

```python
class GridMap:
    """2D grid-based map for pathfinding visualization."""

    WALL = "#"
    EMPTY = "."
    START = "S"
    END = "E"
    PATH = "*"
    EXPLORED = "o"

    def __init__(self, width: int, height: int) -> None:
        self.width = width
        self.height = height
        self.grid: list[list[str]] = [
            [self.EMPTY for _ in range(width)] for _ in range(height)
        ]
        self.start: tuple[int, int] | None = None
        self.end: tuple[int, int] | None = None

    def set_wall(self, x: int, y: int) -> None:
        if self._in_bounds(x, y):
            self.grid[y][x] = self.WALL

    def set_start(self, x: int, y: int) -> None:
        if self._in_bounds(x, y):
            self.grid[y][x] = self.START
            self.start = (x, y)

    def set_end(self, x: int, y: int) -> None:
        if self._in_bounds(x, y):
            self.grid[y][x] = self.END
            self.end = (x, y)

    def to_graph(self) -> Graph:
        graph = Graph(directed=False)
        for y in range(self.height):
            for x in range(self.width):
                if self.grid[y][x] == self.WALL:
                    continue

                node_name = f"{x},{y}"
                graph.add_node(node_name, float(x), float(y))

                for dx, dy in [(0, 1), (0, -1), (1, 0), (-1, 0)]:
                    nx, ny = x + dx, y + dy
                    if self._in_bounds(nx, ny) and self.grid[ny][nx] != self.WALL:
                        neighbor_name = f"{nx},{ny}"
                        graph.add_edge(node_name, neighbor_name, 1.0)

        return graph

    def mark_path(self, path: list[str]) -> None:
        for node in path:
            x, y = map(int, node.split(","))
            if self.grid[y][x] not in (self.START, self.END):
                self.grid[y][x] = self.PATH

    def mark_explored(self, explored: set[str]) -> None:
        for node in explored:
            x, y = map(int, node.split(","))
            if self.grid[y][x] == self.EMPTY:
                self.grid[y][x] = self.EXPLORED

    def display(self) -> str:
        lines = []
        for row in self.grid:
            lines.append("".join(row))
        return "\n".join(lines)

    def _in_bounds(self, x: int, y: int) -> bool:
        return 0 <= x < self.width and 0 <= y < self.height
```

## Complete Route Finder

```python
class RouteFinder:
    """
    Complete route finding system combining Dijkstra and A*.

    Usage:
        finder = RouteFinder()
        finder.load_graph(graph)
        result = finder.find_route("A", "B", algorithm="astar")
    """

    def __init__(self) -> None:
        self.graph: Graph | None = None
        self.dijkstra = Dijkstra()
        self.astar = AStar()

    def load_graph(self, graph: Graph) -> None:
        self.graph = graph

    def find_route(
        self,
        start: str,
        end: str,
        algorithm: str = "dijkstra",
    ) -> PathResult | None:
        if self.graph is None:
            raise ValueError("No graph loaded. Call load_graph() first.")

        if algorithm == "dijkstra":
            return self.dijkstra.find_shortest_path(self.graph, start, end)
        elif algorithm == "astar":
            return self.astar.find_path(self.graph, start, end)
        else:
            raise ValueError(f"Unknown algorithm: {algorithm}")

    def find_all_routes(self, start: str) -> dict[str, PathResult | None]:
        if self.graph is None:
            raise ValueError("No graph loaded.")

        results = {}
        for node in self.graph.nodes:
            results[node] = self.dijkstra.find_shortest_path(
                self.graph, start, node
            )
        return results

    def compare_algorithms(
        self, start: str, end: str
    ) -> dict[str, PathResult | None]:
        """Compare Dijkstra and A* performance."""
        return {
            "dijkstra": self.find_route(start, end, "dijkstra"),
            "astar": self.find_route(start, end, "astar"),
        }

    def find_k_shortest_paths(
        self, start: str, end: str, k: int = 3
    ) -> list[PathResult]:
        """Find k-shortest paths using deviation method."""
        if self.graph is None:
            raise ValueError("No graph loaded.")

        results: list[PathResult] = []
        blocked_edges: set[tuple[str, str]] = set()

        for _ in range(k):
            result = self.dijkstra.find_shortest_path(
                self.graph, start, end
            )
            if result is None:
                break

            results.append(result)

            # Block edges along this path for next iteration
            for i in range(len(result.path) - 1):
                blocked_edges.add((result.path[i], result.path[i + 1]))

        return results
```

## Visualization

```python
def visualize_comparison(
    graph: Graph, start: str, end: str
) -> str:
    """Compare Dijkstra and A* side by side."""
    finder = RouteFinder()
    finder.load_graph(graph)

    dijkstra_result = finder.find_route(start, end, "dijkstra")
    astar_result = finder.find_route(start, end, "astar")

    output = ["=" * 50, "Route Finder Comparison", "=" * 50]

    for name, result in [("Dijkstra", dijkstra_result), ("A*", astar_result)]:
        output.append(f"\n{name}:")
        if result:
            output.append(f"  Path: {' -> '.join(result.path)}")
            output.append(f"  Cost: {result.total_cost:.2f}")
            output.append(f"  Nodes explored: {result.nodes_explored}")
        else:
            output.append("  No path found")

    if dijkstra_result and astar_result:
        savings = (
            (dijkstra_result.nodes_explored - astar_result.nodes_explored)
            / dijkstra_result.nodes_explored
            * 100
        )
        output.append(f"\nA* explored {savings:.1f}% fewer nodes")

    return "\n".join(output)
```

## Testing

```python
import pytest


class TestRouteFinder:
    def setup_method(self) -> None:
        self.graph = Graph(directed=False)
        edges = [
            ("A", "B", 4), ("A", "C", 2), ("B", "D", 3),
            ("C", "B", 1), ("C", "D", 5), ("D", "E", 1),
        ]
        for from_n, to_n, w in edges:
            self.graph.add_edge(from_n, to_n, w)

    def test_dijkstra_shortest_path(self) -> None:
        dijkstra = Dijkstra()
        result = dijkstra.find_shortest_path(self.graph, "A", "E")
        assert result is not None
        assert result.path[0] == "A"
        assert result.path[-1] == "E"
        assert result.total_cost == 7.0  # A -> C -> B -> D -> E

    def test_astar_path(self) -> None:
        astar = AStar()
        result = astar.find_path(self.graph, "A", "E")
        assert result is not None
        assert result.path[0] == "A"
        assert result.path[-1] == "E"

    def test_no_path(self) -> None:
        graph = Graph(directed=True)
        graph.add_edge("A", "B", 1)
        dijkstra = Dijkstra()
        result = dijkstra.find_shortest_path(graph, "B", "A")
        assert result is None

    def test_same_node(self) -> None:
        dijkstra = Dijkstra()
        result = dijkstra.find_shortest_path(self.graph, "A", "A")
        assert result is not None
        assert result.total_cost == 0.0

    def test_grid_pathfinding(self) -> None:
        grid = GridMap(5, 5)
        grid.set_start(0, 0)
        grid.set_end(4, 4)
        grid.set_wall(1, 1)
        grid.set_wall(2, 1)
        grid.set_wall(3, 1)

        graph = grid.to_graph()
        dijkstra = Dijkstra()
        result = dijkstra.find_shortest_path(graph, "0,0", "4,4")
        assert result is not None

    def test_compare_algorithms(self) -> None:
        finder = RouteFinder()
        finder.load_graph(self.graph)
        comparison = finder.compare_algorithms("A", "E")
        assert "dijkstra" in comparison
        assert "astar" in comparison
        assert comparison["dijkstra"] is not None
        assert comparison["astar"] is not None
```

## Extensions

```
Try adding these features:
├── Time-dependent edge weights (rush hour)
├── Traffic simulation with dynamic updates
├── Multiple transportation modes
├── Turn restrictions at intersections
├── Real map data (OpenStreetMap integration)
├── Interactive GUI with tkinter or pygame
└── REST API for route queries
```

---

**Next:** [Social-Network-Graph.md](./Social-Network-Graph.md) — Build a social network with friend recommendations
