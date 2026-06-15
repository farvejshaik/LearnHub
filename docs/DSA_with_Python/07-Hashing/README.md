# 07 - Hashing

> **Phase 3 - Non-Linear Structures** | HashMap, HashSet & Applications

[Back to Index](../README.md) | [Previous: Queue](../06-Queue/) | [Next: HashMap.md](./HashMap.md)

---

## Overview

**Hashing** maps keys to indices using a hash function, enabling O(1) average-case lookup, insertion, and deletion. It's the backbone of Python's `dict` and `set`, and one of the most important concepts in computer science.

A hash function takes a key and produces a fixed-size integer (hash code). This hash code determines where the key's data is stored in memory, allowing direct access without searching.

## What You'll Learn

| File | Topic | Key Concepts |
|------|-------|--------------|
| [HashMap.md](./HashMap.md) | Hash Maps | Hash functions, collisions, chaining, open addressing, Python dict |
| [HashSet.md](./HashSet.md) | Hash Sets | Membership testing, set operations, Python set, set algebra |
| [Problems.md](./Problems.md) | Practice Problems | 9 problems (3 Easy, 4 Medium, 2 Hard) with solutions |

## Core Concept: Hashing

```
Key → Hash Function → Index → Array Slot
"cat" → hash("cat") → 7 → table[7]

┌───────┐
│ 0     │
│ 1     │
│ 2     │
│ 3     │ ← "dog" hashes to 3
│ 4     │
│ 5     │ ← "cat" hashes to 5
│ 6     │
│ 7     │
└───────┘
```

### How It Works

1. **Hash Function**: Converts key → integer (hash code)
2. **Index Mapping**: `index = hash(key) % table_size`
3. **Storage**: Key-value pair stored at that index
4. **Lookup**: Re-compute hash, go directly to that index — no searching needed

## Hashing vs Other Structures

| Operation | Array | Linked List | BST | **HashMap** |
|-----------|-------|-------------|-----|-------------|
| Search | O(n) | O(n) | O(log n) | **O(1)** avg |
| Insert | O(n) | O(1) | O(log n) | **O(1)** avg |
| Delete | O(n) | O(n) | O(log n) | **O(1)** avg |
| Ordered? | No | No | Yes | No |

Hash maps trade ordering for speed — they're the fastest lookup structure available.

## Collision Handling

When two keys hash to the same index, we need a strategy to handle it:

```
Chaining:                    Open Addressing:
table[i] → [key1] → [key2]   table[3] = "cat"
                              table[4] = "dog" (probed to next slot)
```

### Methods Compared

| Method | How It Works | Pros | Cons |
|--------|-------------|------|------|
| **Chaining** | Each slot holds a linked list | Simple, handles load > 1 | Extra pointer overhead |
| **Linear Probing** | Try next slot on collision | Cache-friendly | Primary clustering |
| **Quadratic Probing** | Try i² slots away | Reduces clustering | May not find empty slot |
| **Double Hashing** | Use second hash function | Best distribution | More computation |

## Quick Reference

| Operation | Average | Worst | Python |
|-----------|---------|-------|--------|
| Insert | O(1) | O(n) | `d[k] = v` |
| Lookup | O(1) | O(n) | `d[k]` |
| Delete | O(1) | O(n) | `del d[k]` |
| Keys | O(n) | O(n) | `d.keys()` |
| Values | O(n) | O(n) | `d.values()` |
| Items | O(n) | O(n) | `d.items()` |

## When to Use Hashing

- **Fast lookups** by key — O(1) average case
- **Frequency counting** — count occurrences efficiently
- **Two-sum pattern** — store seen values, check for complement
- **Duplicate detection** — sets for O(1) membership test
- **Grouping** — group anagrams, group by property
- **Caching** — memoization, LRU cache
- **Set intersection/union** — O(min(m,n)) vs O(m×n) with sorting

## When NOT to Use Hashing

- Need ordered iteration → use TreeMap or sorted structure
- Need range queries → use BST
- Memory is tight → arrays may be more efficient
- Worst-case guarantees needed → use balanced BST
- Keys are not hashable → lists, dicts can't be keys

## Python Built-in Hashing

```python
# dict — hash map
d = {"name": "Alice", "age": 30}
print(d["name"])     # O(1) lookup
d["city"] = "NYC"    # O(1) insert
del d["city"]        # O(1) delete

# set — hash set
s = {1, 2, 3, 4, 5}
print(3 in s)        # O(1) membership test
s.add(6)             # O(1) insert
s.discard(2)         # O(1) remove (no error if missing)

# Set operations
a = {1, 2, 3}
b = {3, 4, 5}
print(a | b)         # Union: {1, 2, 3, 4, 5}
print(a & b)         # Intersection: {3}
print(a - b)         # Difference: {1, 2}
print(a ^ b)         # Symmetric diff: {1, 2, 4, 5}
```

## Complexity Cheat Sheet

```
                    HashMap     HashSet     TreeMap     Array
                    ───────     ───────     ───────     ─────
Insert              O(1) avg    O(1) avg    O(log n)    O(n)
Lookup              O(1) avg    O(1) avg    O(log n)    O(n)
Delete              O(1) avg    O(1) avg    O(log n)    O(n)
Space               O(n)        O(n)        O(n)        O(n)
Ordered iteration   No          No          Yes         Yes
```

## Prerequisites

- [01 - Python Basics](../01-Python-Basics/)
- [06 - Queue](../06-Queue/) — uses hash maps for visited tracking

## Key Takeaways

1. **HashMap/Set are O(1) average** — use them whenever you need fast lookup
2. **Hash collisions are normal** — chaining handles them gracefully
3. **Keys must be hashable** — immutable types (str, int, tuple, frozenset)
4. **Sets are just HashMaps** — with values discarded (all values are None)
5. **Python dict is highly optimized** — written in C, uses open addressing with probing
6. **Load factor matters** — resize when > 0.75 to maintain O(1) performance
7. **PYTHONHASHSEED** — Python randomizes hash seeds between runs for security

## Common Patterns

### Frequency Counter
```python
from collections import Counter

def count_freq(items):
    return dict(Counter(items))

words = ["apple", "banana", "apple", "cherry"]
print(count_freq(words))  # {'apple': 2, 'banana': 1, 'cherry': 1}
```

### Two Sum Pattern
```python
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []
```

### Grouping Pattern
```python
from collections import defaultdict

def group_by_length(words):
    groups = defaultdict(list)
    for word in words:
        groups[len(word)].append(word)
    return dict(groups)
```

### Anagram Grouping
```python
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for word in words:
        key = "".join(sorted(word))
        groups[key].append(word)
    return list(groups.values())
```

## Learning Path

```
HashMap.md (hash functions, collisions, Python dict)
    ↓
HashSet.md (set operations, membership testing, set algebra)
    ↓
Problems.md (practice — 9 problems across difficulty levels)
```

## Navigation

| Section | Link | Time |
|---------|------|------|
| HashMap | [HashMap.md](./HashMap.md) | 2h |
| HashSet | [HashSet.md](./HashSet.md) | 1.5h |
| Practice Problems | [Problems.md](./Problems.md) | 2.5h |

## Related Topics

- **Queue** (06-Queue/) — uses hash maps for visited tracking
- **Trees** (08-Tree/) — hash maps for path sums, traversals
- **Graphs** (10-Graph/) — hash maps for adjacency lists, visited sets
- **Dynamic Programming** (11-DP/) — memoization uses hash maps

---

**Phase:** 3 - Non-Linear Structures | **Time:** 0.5h
