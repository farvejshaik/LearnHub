# HashSet — Unique Element Collection

> O(1) average-case membership testing using hash-based storage.

**Phase:** 3 - Non-Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous: HashMap.md](./HashMap.md) | [Next: Problems.md](./Problems.md)

---

## Table of Contents

- [What is a HashSet?](#what-is-a-hashset)
- [HashSet vs HashMap](#hashset-vs-hashmap)
- [Python set Operations](#python-set-operations)
- [Set Algebra (Union, Intersection, Difference)](#set-algebra)
- [Custom HashSet Implementation](#custom-hashset-implementation)
- [ASCII Diagram Walkthrough](#ascii-diagram-walkthrough)
- [Time Complexity](#time-complexity)
- [Use Cases & Patterns](#use-cases--patterns)
- [Full Example](#full-example)

---

## What is a HashSet?

A **hash set** stores **unique elements** using a hash table (keys only, no values). It provides:
- **O(1)** average-case insert, lookup, delete
- **No duplicate elements**
- **Unordered** (no index access)

```
Set: {"apple", "banana", "cherry"}

Hash function maps each element to a bucket:

┌───────┐
│   0   │ → None
├───────┤
│   1   │ → "cherry"
├───────┤
│   2   │ → None
├───────┤
│   3   │ → "apple" → "banana" (collided, chained)
├───────┤
│   4   │ → None
└───────┘
```

## HashSet vs HashMap

| Feature | HashSet | HashMap |
|---------|---------|---------|
| Stores | Keys only | Key-value pairs |
| Add | `s.add(x)` | `d[k] = v` |
| Lookup | `x in s` | `k in d` |
| Internal | HashMap with dummy value | HashMap |
| Use case | Uniqueness, membership | Association, lookup |

```python
# Under the hood, set is a dict with no values
s = {"a", "b", "c"}
d = dict.fromkeys(["a", "b", "c"])  # {'a': None, 'b': None, 'c': None}
# Both use the same hash table internally
```

## Python set Operations

### Creating Sets

```python
# Empty set (must use set(), not {})
empty: set[int] = set()

# From list (removes duplicates)
s = set([1, 2, 2, 3, 3, 3])  # {1, 2, 3}

# Set literal
s = {1, 2, 3, 4, 5}

# From string
s = set("hello")  # {'h', 'e', 'l', 'o'} — duplicates removed

# Set comprehension
s = {x**2 for x in range(5)}  # {0, 1, 4, 9, 16}
```

### Adding & Removing

```python
s: set[str] = set()

# Add
s.add("apple")
s.add("banana")
s.add("apple")  # no effect, already exists
print(s)  # {'apple', 'banana'}

# Remove (raises KeyError if missing)
s.remove("apple")

# Discard (no error if missing)
s.discard("nonexistent")  # safe

# Pop (remove and return arbitrary element)
item = s.pop()

# Clear
s.clear()  # set()
```

### Membership Testing

```python
fruits = {"apple", "banana", "cherry"}

# O(1) average case
print("apple" in fruits)   # True
print("grape" in fruits)   # False

# Subset and superset
a = {1, 2}
b = {1, 2, 3, 4}
print(a.issubset(b))      # True  (a ⊆ b)
print(b.issuperset(a))    # True  (b ⊇ a)
print({1, 5}.issubset(b)) # False
```

## Set Algebra

### Union (∪) — All elements from both sets

```python
a = {1, 2, 3}
b = {3, 4, 5}

print(a | b)            # {1, 2, 3, 4, 5}
print(a.union(b))       # {1, 2, 3, 4, 5}
print(a.union([4, 5]))  # {1, 2, 3, 4, 5}
```

```
a = {1, 2, 3}        b = {3, 4, 5}

  ┌───┐                  ┌───┐
  │ 1 │    ┌───┐        │ 5 │
  │ 2 │    │ 3 │        │ 4 │
  └───┘    └───┘        └───┘

a | b = {1, 2, 3, 4, 5}
  ┌───────────────┐
  │ 1  2  3  4  5 │
  └───────────────┘
```

### Intersection (∩) — Common elements

```python
a = {1, 2, 3, 4}
b = {3, 4, 5, 6}

print(a & b)            # {3, 4}
print(a.intersection(b))  # {3, 4}
```

```
a = {1, 2, 3, 4}      b = {3, 4, 5, 6}

  ┌───┐                  ┌───┐
  │ 1 │   ┌───┐         │ 5 │
  │ 2 │   │ 3 │ ←───→  │   │
  └───┘   │ 4 │ ←───→  │   │
          └───┘         └───┘

a & b = {3, 4}
```

### Difference (−) — Elements in a but not in b

```python
a = {1, 2, 3, 4}
b = {3, 4, 5, 6}

print(a - b)           # {1, 2}
print(a.difference(b)) # {1, 2}
print(b - a)           # {5, 6}
```

```
a = {1, 2, 3, 4}      b = {3, 4, 5, 6}

a - b = {1, 2}
  ┌───┐
  │ 1 │   ┌───┐
  │ 2 │   │ 3 │ ←───→ removed
  └───┘   │ 4 │ ←───→ removed
          └───┘
```

### Symmetric Difference (△) — Elements in either but not both

```python
a = {1, 2, 3, 4}
b = {3, 4, 5, 6}

print(a ^ b)                   # {1, 2, 5, 6}
print(a.symmetric_difference(b))  # {1, 2, 5, 6}
```

```
a = {1, 2, 3, 4}      b = {3, 4, 5, 6}

a ^ b = {1, 2, 5, 6}
  ┌───┐                  ┌───┐
  │ 1 │   [3] ← removed  │ 5 │
  │ 2 │   [4] ← removed  │ 6 │
  └───┘                  └───┘
```

### Set Operations Summary

| Operation | Operator | Method | Result |
|-----------|----------|--------|--------|
| Union | &#124; | `a.union(b)` | All elements from both |
| Intersection | `&` | `a.intersection(b)` | Common elements |
| Difference | `-` | `a.difference(b)` | In a, not in b |
| Symmetric Diff | `^` | `a.symmetric_difference(b)` | In either, not both |
| Subset | — | `a.issubset(b)` | All a in b? |
| Superset | — | `a.issuperset(b)` | All b in a? |
| Disjoint | — | `a.isdisjoint(b)` | No common elements? |

## Custom HashSet Implementation

```python
class HashSet:
    """HashSet using a HashMap with a dummy value."""

    def __init__(self) -> None:
        self._map: dict[object, bool] = {}

    def add(self, item: object) -> None:
        self._map[item] = True

    def remove(self, item: object) -> None:
        if item not in self._map:
            raise KeyError(item)
        del self._map[item]

    def contains(self, item: object) -> bool:
        return item in self._map

    def size(self) -> int:
        return len(self._map)

    def is_empty(self) -> bool:
        return len(self._map) == 0

    def to_list(self) -> list[object]:
        return list(self._map.keys())

    def union(self, other: "HashSet") -> "HashSet":
        result = HashSet()
        for item in self._map:
            result.add(item)
        for item in other._map:
            result.add(item)
        return result

    def intersection(self, other: "HashSet") -> "HashSet":
        result = HashSet()
        smaller, larger = (self, other) if len(self._map) <= len(other._map) else (other, self)
        for item in smaller._map:
            if item in larger._map:
                result.add(item)
        return result

    def difference(self, other: "HashSet") -> "HashSet":
        result = HashSet()
        for item in self._map:
            if item not in other._map:
                result.add(item)
        return result

    def __contains__(self, item: object) -> bool:
        return self.contains(item)

    def __len__(self) -> int:
        return self.size()

    def __repr__(self) -> str:
        return f"HashSet({self.to_list()})"


# Usage
s1 = HashSet()
s1.add(1)
s1.add(2)
s1.add(3)

s2 = HashSet()
s2.add(3)
s2.add(4)
s2.add(5)

print(s1.union(s2))        # HashSet([1, 2, 3, 4, 5])
print(s1.intersection(s2)) # HashSet([3])
print(s1.difference(s2))   # HashSet([1, 2])
```

## ASCII Diagram Walkthrough

### Set Lifecycle

```
Empty set: {}
add("apple"): {"apple"}
add("banana"): {"apple", "banana"}
add("cherry"): {"apple", "banana", "cherry"}
add("apple"): {"apple", "banana", "cherry"}  (no change)
remove("banana"): {"apple", "cherry"}
contains("apple"): True
contains("grape"): False
```

### Hash Table for Set

```
Set: {"apple", "cherry", "elderberry"}

hash("apple") % 8 = 3
hash("cherry") % 8 = 3  → collision!
hash("elderberry") % 8 = 7

table (chaining):
┌───────┐
│   0   │ → None
│   1   │ → None
│   2   │ → None
│   3   │ → "apple" → "cherry" → None
│   4   │ → None
│   5   │ → None
│   6   │ → None
│   7   │ → "elderberry" → None
└───────┘
```

## Time Complexity

| Operation | Average | Worst |
|-----------|---------|-------|
| Add | O(1) | O(n) |
| Remove | O(1) | O(n) |
| Contains | O(1) | O(n) |
| Union (a, b) | O(len(a) + len(b)) | O(n²) |
| Intersection (a, b) | O(min(len(a), len(b))) | O(n²) |
| Difference (a, b) | O(len(a)) | O(n²) |

## Use Cases & Patterns

### Remove Duplicates

```python
def remove_duplicates(items: list[str]) -> list[str]:
    """Remove duplicates while preserving order."""
    seen: set[str] = set()
    result: list[str] = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result


print(remove_duplicates(["a", "b", "a", "c", "b"]))  # ['a', 'b', 'c']
```

### Check if All Elements Unique

```python
def all_unique(items: list[str]) -> bool:
    return len(items) == len(set(items))


print(all_unique(["a", "b", "c"]))  # True
print(all_unique(["a", "b", "a"]))  # False
```

### Find Common Elements

```python
def common_elements(a: list[int], b: list[int]) -> list[int]:
    return list(set(a) & set(b))


print(common_elements([1, 2, 3, 4], [3, 4, 5, 6]))  # [3, 4]
```

### Find Missing Number

```python
def find_missing(nums: list[int], n: int) -> int:
    """Find missing number from 1 to n."""
    full = set(range(1, n + 1))
    return (full - set(nums)).pop()


print(find_missing([1, 2, 4, 5], 5))  # 3
```

### Anagram Grouping

```python
from collections import defaultdict


def group_anagrams(words: list[str]) -> list[list[str]]:
    groups: dict[str, list[str]] = defaultdict(list)
    for word in words:
        key = "".join(sorted(word))
        groups[key].append(word)
    return list(groups.values())


print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
# [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
```

### Subarray Sum Equals K

```python
def subarray_sum(nums: list[int], k: int) -> int:
    """Count subarrays with sum equal to k."""
    count = 0
    prefix = 0
    seen: dict[int, int] = {0: 1}

    for num in nums:
        prefix += num
        if prefix - k in seen:
            count += seen[prefix - k]
        seen[prefix] = seen.get(prefix, 0) + 1

    return count


print(subarray_sum([1, 1, 1], 2))       # 2
print(subarray_sum([1, 2, 3], 3))       # 2
```

## Full Example: Set Operations Utility

```python
class SetOps:
    """Utility class for common set operations."""

    @staticmethod
    def unique_elements(items: list[object]) -> list[object]:
        return list(set(items))

    @staticmethod
    def intersection_of_lists(a: list[object], b: list[object]) -> list[object]:
        return list(set(a) & set(b))

    @staticmethod
    def difference_of_lists(a: list[object], b: list[object]) -> list[object]:
        return list(set(a) - set(b))

    @staticmethod
    def is_subset(a: list[object], b: list[object]) -> bool:
        return set(a).issubset(set(b))

    @staticmethod
    def powerset(s: list[object]) -> list[list[object]]:
        """Generate all subsets."""
        result: list[list[object]] = [[]]
        for elem in s:
            result += [subset + [elem] for subset in result]
        return result


if __name__ == "__main__":
    print(SetOps.unique_elements([1, 2, 2, 3, 3, 3]))  # [1, 2, 3]
    print(SetOps.intersection_of_lists([1, 2, 3], [2, 3, 4]))  # [2, 3]
    print(SetOps.is_subset([1, 2], [1, 2, 3]))  # True
    print(SetOps.powerset([1, 2, 3]))
    # [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]
```

## Common Mistakes

| Mistake | Problem | Fix |
|---------|---------|-----|
| `s = {}` creates dict, not set | TypeError | Use `set()` |
| Using set for ordered data | No index access | Use list |
| Modifying set while iterating | RuntimeError | Copy first or use list comprehension |
| Expecting sorted output | Sets are unordered | Use `sorted(set(...))` |

---

**Phase:** 3 - Non-Linear Structures | **Time:** 1.5h
