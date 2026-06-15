# HashMap — Key-Value Hashing

> O(1) average-case lookup, insertion, and deletion using hash functions.

**Phase:** 3 - Non-Linear Structures | **Time:** 2h

[Back to Index](../README.md) | [Previous: README.md](./README.md) | [Next: HashSet.md](./HashSet.md)

---

## Table of Contents

- [What is a HashMap?](#what-is-a-hashmap)
- [How Hashing Works](#how-hashing-works)
- [Hash Functions](#hash-functions)
- [Collision Handling: Chaining](#collision-handling-chaining)
- [Collision Handling: Open Addressing](#collision-handling-open-addressing)
- [Python dict Implementation](#python-dict-implementation)
- [Custom HashMap Implementation](#custom-hashmap-implementation)
- [ASCII Diagram Walkthrough](#ascii-diagram-walkthrough)
- [Time Complexity](#time-complexity)
- [Common Operations & Patterns](#common-operations--patterns)
- [Applications](#applications)
- [Full Example](#full-example)

---

## What is a HashMap?

A **hash map** (hash table, dictionary) stores **key-value pairs** and provides:
- **O(1)** average-case insert, lookup, delete
- Keys must be **hashable** (immutable: str, int, tuple)
- Values can be anything

```
Key → Hash Function → Index → Array Slot → Value

┌─────────────────────────────────┐
│ Index │ Key    │ Value          │
├───────┼────────┼────────────────┤
│   0   │        │                │
│   1   │ "age"  │ 25             │
│   2   │        │                │
│   3   │ "name" │ "Alice"        │
│   4   │ "city" │ "New York"     │
│   5   │        │                │
└─────────────────────────────────┘
```

## How Hashing Works

### Step 1: Hash Function

Takes a key and returns an integer (hash code).

```
hash("name") → 2847593 → 2847593 % 8 = 5
hash("age")  → 1839472 → 1839472 % 8 = 0
hash("city") → 9274812 → 9274812 % 8 = 4
```

### Step 2: Map to Array Index

Use modulo with array size: `index = hash(key) % capacity`

### Step 3: Store/Retrieve

```
set("name", "Alice"):
  index = hash("name") % 8 = 5
  table[5] = ("name", "Alice")

get("name"):
  index = hash("name") % 8 = 5
  return table[5].value  → "Alice"
```

## Hash Functions

### Python's Built-in Hash

```python
# Python's built-in hash() function
print(hash("hello"))      # some integer
print(hash(42))           # 42
print(hash((1, 2, 3)))   # tuple is hashable
print(hash([1, 2, 3]))   # TypeError: list is not hashable

# Consistent within a process (randomized between runs)
print(hash("test"))  # same value in same process
```

### Simple Hash Functions

```python
def simple_hash(key: str, table_size: int) -> int:
    """Simple polynomial rolling hash."""
    h = 0
    for char in key:
        h = h * 31 + ord(char)
    return h % table_size


# Example
print(simple_hash("cat", 10))  # index for "cat"
print(simple_hash("dog", 10))  # index for "dog"
print(simple_hash("act", 10))  # different index (hopefully)
```

### Common Hash Strategies

| Strategy | Formula | Good For |
|----------|---------|----------|
| Division | `key % table_size` | General purpose |
| Multiplication | `floor(table_size * (key * A % 1))` | Uniform distribution |
| Polynomial | `Σ key[i] * p^i` | Strings |
| FNV-1a | XOR + multiply with primes | Fast, low collision |

## Collision Handling: Chaining

Each bucket holds a **linked list** (or Python list) of entries that hash to the same index.

```
Hash function maps to indices 0-4

table:
┌───────┐
│   0   │ → ("apple", 1) → ("grape", 6) → None
├───────┤
│   1   │ → ("banana", 2) → None
├───────┤
│   2   │ → ("cherry", 3) → None
├───────┤
│   3   │ → ("date", 4) → ("elderberry", 5) → None
├───────┤
│   4   │ → None
└───────┘

"apple" and "grape" collide at index 0 → chain together
```

### Chaining Operations

```python
class ChainingHashMap:
    """HashMap using separate chaining (linked lists)."""

    def __init__(self, capacity: int = 16) -> None:
        self._capacity = capacity
        self._size = 0
        self._buckets: list[list[tuple[str, object]]] = [[] for _ in range(capacity)]

    def _hash(self, key: str) -> int:
        """Compute bucket index from key."""
        return hash(key) % self._capacity

    def set(self, key: str, value: object) -> None:
        """Insert or update key-value pair."""
        idx = self._hash(key)
        bucket = self._buckets[idx]

        for i, (k, v) in enumerate(bucket):
            if k == key:
                bucket[i] = (key, value)  # update
                return

        bucket.append((key, value))  # insert new
        self._size += 1
        if self._size > self._capacity * 0.75:
            self._resize()

    def get(self, key: str) -> object | None:
        """Retrieve value by key."""
        idx = self._hash(key)
        bucket = self._buckets[idx]

        for k, v in bucket:
            if k == key:
                return v
        return None

    def delete(self, key: str) -> bool:
        """Remove key-value pair. Returns True if removed."""
        idx = self._hash(key)
        bucket = self._buckets[idx]

        for i, (k, v) in enumerate(bucket):
            if k == key:
                bucket.pop(i)
                self._size -= 1
                return True
        return False

    def contains(self, key: str) -> bool:
        return self.get(key) is not None

    def keys(self) -> list[str]:
        result = []
        for bucket in self._buckets:
            for k, _ in bucket:
                result.append(k)
        return result

    def values(self) -> list[object]:
        result = []
        for bucket in self._buckets:
            for _, v in bucket:
                result.append(v)
        return result

    def items(self) -> list[tuple[str, object]]:
        result = []
        for bucket in self._buckets:
            result.extend(bucket)
        return result

    def _resize(self) -> None:
        """Double capacity when load factor exceeds 0.75."""
        old_buckets = self._buckets
        self._capacity *= 2
        self._buckets = [[] for _ in range(self._capacity)]
        self._size = 0
        for bucket in old_buckets:
            for k, v in bucket:
                self.set(k, v)

    def size(self) -> int:
        return self._size

    def __repr__(self) -> str:
        items = self.items()
        return f"ChainingHashMap({dict(items)})"
```

### Chaining Load Factor

```
Load Factor (α) = n / m
  n = number of entries
  m = number of buckets

α = 0.5 → half full, very few collisions
α = 1.0 → one entry per bucket on average
α > 1.0 → chains growing, performance degrades

Best practice: resize when α > 0.75
```

## Collision Handling: Open Addressing

All entries stored in the array itself. When a collision occurs, **probe** for the next open slot.

### Linear Probing

```
hash("cat") = 3, hash("dog") = 3 → collision!

Insert "cat":
  table[3] = "cat"  ✓

Insert "dog":
  table[3] occupied → try table[4]
  table[4] = "dog"  ✓

Insert "bird" (hash=4):
  table[4] occupied → try table[5]
  table[5] = "bird"  ✓

table:
┌───────┐
│   0   │
│   1   │
│   2   │
│   3   │ "cat"
│   4   │ "dog"  ← probed from 3
│   5   │ "bird" ← probed from 4
│   6   │
└───────┘
```

### Quadratic Probing

Probes: `h(k, i) = (h'(k) + i²) % m`

```
hash("cat") = 3 → collision
Try 3 + 1² = 4
Try 3 + 2² = 7
Try 3 + 3² = 12 % m
```

### Double Hashing

Uses a second hash function: `h(k, i) = (h₁(k) + i * h₂(k)) % m`

```python
class LinearProbingHashMap:
    """HashMap using linear probing for collision resolution."""

    def __init__(self, capacity: int = 16) -> None:
        self._capacity = capacity
        self._size = 0
        self._keys: list[str | None] = [None] * capacity
        self._values: list[object | None] = [None] * capacity
        self._DELETED = object()  # sentinel for deleted slots

    def _hash(self, key: str) -> int:
        return hash(key) % self._capacity

    def set(self, key: str, value: object) -> None:
        if self._size > self._capacity * 0.5:
            self._resize()

        idx = self._hash(key)
        while self._keys[idx] is not None and self._keys[idx] is not self._DELETED:
            if self._keys[idx] == key:
                self._values[idx] = value  # update
                return
            idx = (idx + 1) % self._capacity

        self._keys[idx] = key
        self._values[idx] = value
        self._size += 1

    def get(self, key: str) -> object | None:
        idx = self._hash(key)
        while self._keys[idx] is not None:
            if self._keys[idx] == key:
                return self._values[idx]
            idx = (idx + 1) % self._capacity
        return None

    def delete(self, key: str) -> bool:
        idx = self._hash(key)
        while self._keys[idx] is not None:
            if self._keys[idx] == key:
                self._keys[idx] = self._DELETED
                self._values[idx] = None
                self._size -= 1
                return True
            idx = (idx + 1) % self._capacity
        return False

    def _resize(self) -> None:
        old_keys = self._keys
        old_values = self._values
        self._capacity *= 2
        self._keys = [None] * self._capacity
        self._values = [None] * self._capacity
        self._size = 0
        for k, v in zip(old_keys, old_values):
            if k is not None and k is not self._DELETED:
                self.set(k, v)
```

### Open Addressing Cluster Problem

```
Linear probing can cause CLUSTERING:

After inserting several colliding keys:
[_][_][_][A][B][C][D][_][_][_]
            ↑── cluster ──↑

New insertions near index 3 are likely to extend the cluster
→ performance degrades

Quadratic probing and double hashing reduce clustering
```

## Python dict Implementation

Python's `dict` is a hash table with open addressing (probing).

```python
# Basic operations
d: dict[str, int] = {}

# Insert/Update
d["alice"] = 90
d["bob"] = 85
d["charlie"] = 92
d["alice"] = 95  # update

# Lookup
print(d["alice"])       # 95
print(d.get("dave", 0)) # 0 (default)

# Delete
del d["bob"]

# Check existence
print("alice" in d)     # True
print("eve" in d)       # False

# Iterate
print(d.keys())         # dict_keys(['alice', 'charlie'])
print(d.values())       # dict_values([95, 92])
print(d.items())        # dict_items([('alice', 95), ('charlie', 92)])

# Length
print(len(d))           # 2

# Merge (Python 3.9+)
d1 = {"a": 1, "b": 2}
d2 = {"b": 3, "c": 4}
merged = d1 | d2        # {'a': 1, 'b': 3, 'c': 4}

# Dict comprehension
squares = {x: x**2 for x in range(6)}
# {0: 0, 1: 1, 2: 4, 3: 9, 4: 16, 5: 25}
```

### dict Performance

```python
import time

# dict lookup is extremely fast
d = {str(i): i for i in range(1_000_000)}

start = time.perf_counter()
for _ in range(1_000_000):
    _ = d["500000"]
elapsed = time.perf_counter() - start
print(f"1M lookups: {elapsed:.3f}s")  # ~0.05s → ~50ns per lookup
```

## Custom HashMap Implementation

```python
class HashMap:
    """Complete HashMap with chaining and dynamic resizing."""

    def __init__(self, initial_capacity: int = 8) -> None:
        self._capacity = initial_capacity
        self._size = 0
        self._load_factor_threshold = 0.75
        self._buckets: list[list[tuple[object, object]]] = [
            [] for _ in range(self._capacity)
        ]

    def _hash(self, key: object) -> int:
        return hash(key) % self._capacity

    def _resize(self) -> None:
        old_buckets = self._buckets
        self._capacity *= 2
        self._buckets = [[] for _ in range(self._capacity)]
        self._size = 0
        for bucket in old_buckets:
            for k, v in bucket:
                self.put(k, v)

    def put(self, key: object, value: object) -> None:
        if (self._size + 1) / self._capacity > self._load_factor_threshold:
            self._resize()

        idx = self._hash(key)
        bucket = self._buckets[idx]

        for i, (k, v) in enumerate(bucket):
            if k == key:
                bucket[i] = (key, value)
                return

        bucket.append((key, value))
        self._size += 1

    def get(self, key: object) -> object | None:
        idx = self._hash(key)
        for k, v in self._buckets[idx]:
            if k == key:
                return v
        return None

    def remove(self, key: object) -> bool:
        idx = self._hash(key)
        bucket = self._buckets[idx]
        for i, (k, v) in enumerate(bucket):
            if k == key:
                bucket.pop(i)
                self._size -= 1
                return True
        return False

    def contains(self, key: object) -> bool:
        return self.get(key) is not None

    def size(self) -> int:
        return self._size

    def is_empty(self) -> bool:
        return self._size == 0

    def keys(self) -> list[object]:
        return [k for bucket in self._buckets for k, _ in bucket]

    def values(self) -> list[object]:
        return [v for bucket in self._buckets for _, v in bucket]

    def items(self) -> list[tuple[object, object]]:
        return [item for bucket in self._buckets for item in bucket]

    def clear(self) -> None:
        self._buckets = [[] for _ in range(self._capacity)]
        self._size = 0

    def __setitem__(self, key: object, value: object) -> None:
        self.put(key, value)

    def __getitem__(self, key: object) -> object:
        result = self.get(key)
        if result is None and not self.contains(key):
            raise KeyError(key)
        return result

    def __delitem__(self, key: object) -> None:
        if not self.remove(key):
            raise KeyError(key)

    def __contains__(self, key: object) -> bool:
        return self.contains(key)

    def __len__(self) -> int:
        return self._size

    def __repr__(self) -> str:
        return f"HashMap({dict(self.items())})"


# Usage
hm = HashMap()
hm["name"] = "Alice"
hm["age"] = 30
hm["city"] = "NYC"
print(hm["name"])        # Alice
print(len(hm))           # 3
print("age" in hm)       # True
del hm["city"]
print(hm)                # HashMap({'name': 'Alice', 'age': 30})
```

## ASCII Diagram Walkthrough

### Full Chaining HashMap Lifecycle

```
Initial: capacity=4, size=0
┌───────┐
│   0   │ → []
├───────┤
│   1   │ → []
├───────┤
│   2   │ → []
├───────┤
│   3   │ → []
└───────┘

─── put("cat", 5) ───
hash("cat") % 4 = 2
table[2] = [("cat", 5)]

┌───────┐
│   0   │ → []
├───────┤
│   1   │ → []
├───────┤
│   2   │ → [("cat", 5)]
├───────┤
│   3   │ → []
└───────┘

─── put("dog", 8) ───
hash("dog") % 4 = 2 → COLLISION!
Chain at index 2: [("cat", 5), ("dog", 8)]

─── put("bird", 3) ───
hash("bird") % 4 = 0
table[0] = [("bird", 3)]

┌───────┐
│   0   │ → [("bird", 3)]
├───────┤
│   1   │ → []
├───────┤
│   2   │ → [("cat", 5), ("dog", 8)]
├───────┤
│   3   │ → []
└───────┘

─── get("cat") ───
hash("cat") % 4 = 2
Scan chain at index 2: found ("cat", 5) → return 5

─── delete("dog") ───
hash("dog") % 4 = 2
Scan chain: found ("dog", 8) → remove

┌───────┐
│   0   │ → [("bird", 3)]
├───────┤
│   1   │ → []
├───────┤
│   2   │ → [("cat", 5)]
├───────┤
│   3   │ → []
└───────┘
```

## Time Complexity

| Operation | Average | Worst | Amortized |
|-----------|---------|-------|-----------|
| Insert | O(1) | O(n) | O(1) |
| Lookup | O(1) | O(n) | O(1) |
| Delete | O(1) | O(n) | O(1) |
| Resize | O(n) | O(n) | O(1) |

> **Worst case** O(n) happens when all keys hash to the same bucket (e.g., adversarial input). Python mitigates this with random hashing (PYTHONHASHSEED).

## Common Operations & Patterns

### Frequency Counter

```python
def count_freq(items: list[str]) -> dict[str, int]:
    freq: dict[str, int] = {}
    for item in items:
        freq[item] = freq.get(item, 0) + 1
    return freq


words = ["apple", "banana", "apple", "cherry", "banana", "apple"]
print(count_freq(words))
# {'apple': 3, 'banana': 2, 'cherry': 1}
```

### Two Sum Pattern

```python
def two_sum(nums: list[int], target: int) -> tuple[int, int]:
    """Find two numbers that add up to target."""
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return (seen[complement], i)
        seen[num] = i
    return (-1, -1)


print(two_sum([2, 7, 11, 15], 9))  # (0, 1)
```

### Grouping Pattern

```python
from collections import defaultdict


def group_by_length(words: list[str]) -> dict[int, list[str]]:
    groups: dict[int, list[str]] = defaultdict(list)
    for word in words:
        groups[len(word)].append(word)
    return dict(groups)


words = ["go", "goa", "goal", "goat", "golang"]
print(group_by_length(words))
# {2: ['go'], 3: ['goa'], 4: ['goal', 'goat'], 6: ['golang']}
```

## Applications

### Caching (LRU Cache)

```python
from collections import OrderedDict


class LRUCache:
    """Least Recently Used cache using OrderedDict."""

    def __init__(self, capacity: int) -> None:
        self._cache: OrderedDict[str, object] = OrderedDict()
        self._capacity = capacity

    def get(self, key: str) -> object | None:
        if key in self._cache:
            self._cache.move_to_end(key)
            return self._cache[key]
        return None

    def put(self, key: str, value: object) -> None:
        if key in self._cache:
            self._cache.move_to_end(key)
        self._cache[key] = value
        if len(self._cache) > self._capacity:
            self._cache.popitem(last=False)


cache = LRUCache(2)
cache.put("a", 1)
cache.put("b", 2)
print(cache.get("a"))  # 1
cache.put("c", 3)      # evicts "b"
print(cache.get("b"))  # None
```

## Full Example

```python
class HashMap:
    def __init__(self) -> None:
        self._capacity = 8
        self._size = 0
        self._buckets: list[list[tuple[object, object]]] = [
            [] for _ in range(self._capacity)
        ]

    def _hash(self, key: object) -> int:
        return hash(key) % self._capacity

    def put(self, key: object, value: object) -> None:
        if self._size / self._capacity > 0.75:
            self._resize()
        idx = self._hash(key)
        bucket = self._buckets[idx]
        for i, (k, v) in enumerate(bucket):
            if k == key:
                bucket[i] = (key, value)
                return
        bucket.append((key, value))
        self._size += 1

    def get(self, key: object) -> object | None:
        idx = self._hash(key)
        for k, v in self._buckets[idx]:
            if k == key:
                return v
        return None

    def remove(self, key: object) -> bool:
        idx = self._hash(key)
        bucket = self._buckets[idx]
        for i, (k, v) in enumerate(bucket):
            if k == key:
                bucket.pop(i)
                self._size -= 1
                return True
        return False

    def _resize(self) -> None:
        old = self._buckets
        self._capacity *= 2
        self._buckets = [[] for _ in range(self._capacity)]
        self._size = 0
        for bucket in old:
            for k, v in bucket:
                self.put(k, v)

    def __len__(self) -> int:
        return self._size


if __name__ == "__main__":
    hm = HashMap()
    hm.put("apple", 5)
    hm.put("banana", 3)
    hm.put("cherry", 7)
    print(hm.get("apple"))   # 5
    print(hm.get("banana"))  # 3
    hm.remove("banana")
    print(hm.get("banana"))  # None
    print(len(hm))           # 2
```

---

**Phase:** 3 - Non-Linear Structures | **Time:** 2h
