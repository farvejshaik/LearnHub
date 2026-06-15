# 16 — Projects: Apply Your DSA Skills

> "The best way to learn is to build." — Apply everything from phases 01-15 in real-world projects.

## Overview

This phase bridges the gap between solving LeetCode problems and building real software. Each project combines multiple data structures and algorithms into a functional system, giving you portfolio-worthy work and deep understanding.

## Why Projects Matter

| LeetCode | Projects |
|----------|----------|
| Isolated problems | Integrated systems |
| Algorithm in isolation | Algorithm in context |
| No deployment | Real, runnable code |
| No design decisions | Architecture matters |
| "I solved it" | "I built it" |

## Projects in This Phase

```
16-Projects/
├── README.md                    ← You are here
├── Search-Engine.md             ← Trie + HashMap + Inverted Index
├── Route-Finder.md              ← Graph + Dijkstra + A* + Visualization
├── Social-Network-Graph.md      ← Graph + BFS/DFS + Recommendations
└── Mini-Compiler.md             ← Stack + Trees + Lexer + Parser
```

## Project Roadmap

```
Week 1: Search Engine (Trie + HashMap)
         │
         ├── Day 1-2: Build Trie for autocomplete
         ├── Day 3-4: Build Inverted Index for document lookup
         ├── Day 5: Implement TF-IDF ranking
         └── Day 6-7: Integration, testing, extensions

Week 2: Route Finder (Graph + Dijkstra)
         │
         ├── Day 1-2: Graph representation and traversal
         ├── Day 3-4: Implement Dijkstra's algorithm
         ├── Day 5: Add A* with heuristics
         └── Day 6-7: Grid visualization, testing

Week 3: Social Network Graph (Graph + BFS/DFS)
         │
         ├── Day 1-2: Social network data structure
         ├── Day 3-4: BFS for degrees of separation
         ├── Day 5: Friend recommendation engine
         └── Day 6-7: Community detection, PageRank, testing

Week 4: Mini Compiler (Stack + Trees)
         │
         ├── Day 1-2: Lexer (tokenizer)
         ├── Day 3-4: Parser (AST builder)
         ├── Day 5: Evaluator (AST traversal)
         └── Day 6-7: Variables, functions, testing
```

## Skills Matrix

| Project | Data Structures | Algorithms | Concepts | Difficulty |
|---------|----------------|------------|----------|------------|
| Search Engine | Trie, HashMap, MinHeap | Prefix Search, TF-IDF | Information Retrieval | ★☆☆☆☆ |
| Route Finder | Graph, PriorityQueue, Set | Dijkstra, A*, BFS | Pathfinding, Heuristics | ★★☆☆☆ |
| Social Network | Graph, Queue, Set | BFS, DFS, PageRank | Network Analysis | ★★★☆☆ |
| Mini Compiler | Stack, Tree, HashMap | Shunting-Yard, DFS | Parsing, Evaluation | ★★★★☆ |

## How to Use These Projects

### For Learning

1. Read the project overview and architecture
2. Study the provided code structure
3. Build it yourself without looking at the solution
4. Add a feature not covered in the guide
5. Write tests for every component
6. Compare your solution with the reference

### For Portfolio

1. Build the complete project
2. Add a README with screenshots/demos
3. Write unit tests (aim for 80%+ coverage)
4. Deploy to a public GitHub repository
5. Write a blog post about what you learned
6. Present it in interviews as a project example

### For Interviews

1. Be ready to explain your design decisions
2. Know the time/space complexity of every component
3. Discuss trade-offs you made
4. Mention what you'd do differently with more time
5. Show the code and walk through the logic

## Prerequisites

Before starting these projects, ensure you have:

- [ ] Completed phases 01-15 (or equivalent knowledge)
- [ ] Python 3.13+ installed
- [ ] Familiarity with `pytest` for testing
- [ ] Basic understanding of OOP principles
- [ ] Git for version control
- [ ] Virtual environment setup (recommended)

## Project Complexity

```
Difficulty Scale:
★☆☆☆☆  Search Engine      — Intermediate, builds on basics
★★☆☆☆  Route Finder       — Intermediate, graph algorithms
★★★☆☆  Social Network     — Intermediate-Advanced, system design
★★★★☆  Mini Compiler      — Advanced, combines multiple patterns
```

## Testing Strategy

Each project includes a testing section. General guidelines:

```
Unit Tests:
├── Test each class/method independently
├── Cover happy path, edge cases, and error cases
├── Use pytest fixtures for shared setup
└── Aim for 80%+ code coverage

Integration Tests:
├── Test the full pipeline (input → output)
├── Use realistic data
└── Verify performance under load

Manual Testing:
├── Run the project interactively
├── Test with extreme inputs
└── Verify output makes sense
```

## Common Patterns Across Projects

```
All 4 projects share these patterns:

1. Data Structure Selection
   → Choosing the right structure for the problem
   → Trade-offs between time and space

2. Algorithm Implementation
   → Translating pseudocode to Python
   → Handling edge cases and errors

3. System Design
   → Breaking a complex problem into components
   → Defining interfaces between components

4. Testing
   → Writing tests that verify correctness
   → Using mocks and fixtures

5. Documentation
   → Explaining design decisions
   → Documenting time/space complexity
```

## Success Criteria

After completing all 4 projects, you should be able to:

- [ ] Design a system using appropriate data structures
- [ ] Implement algorithms from scratch (no imports for core logic)
- [ ] Write clean, documented, tested Python code
- [ ] Explain complexity trade-offs for each decision
- [ ] Combine multiple DSA concepts in one system
- [ ] Discuss design decisions in an interview setting
- [ ] Extend a project with new features independently

## Portfolio Value

These projects demonstrate:

```
To Employers:
├── Strong DSA fundamentals (not just LeetCode)
├── System design ability
├── Clean code practices
├── Testing discipline
└── Self-directed learning

To Yourself:
├── Confidence in building real systems
├── Understanding of how algorithms connect
├── Experience with full development cycle
└── Foundation for advanced projects
```

## Next Steps After Completion

```
Advanced Projects to Consider:
├── Build a database engine (B-Tree, WAL, SQL parser)
├── Create a distributed hash table (consistent hashing)
├── Implement a version control system (git-like)
├── Build a web crawler (BFS, robots.txt, dedup)
├── Create a compiler for a full language
└── Build a real-time multiplayer game (networking)
```

---

**Start with:** [Search-Engine.md](./Search-Engine.md) — Build a search engine from scratch
