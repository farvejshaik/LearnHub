# Lists, Tuples, and Sets

> Master Python's sequence types: mutable lists, immutable tuples, and unique-element sets with comprehensions, slicing, and operations.

**Level:** Beginner | **Time:** 2.5h | **Prerequisites:** [Operators and Strings](./02-operators-strings.md)

[Back to Index](../README.md) | [Previous: Operators and Strings](./02-operators-strings.md) | [Next: Dictionaries and Control Flow](./04-dictionaries-control-flow.md)

---

## Prerequisites

- Understanding of variables, data types, and operators
- Familiarity with string operations and slicing

## Learning Outcomes

By the end of this section, you will be able to:

- Create, modify, and manipulate lists using all built-in methods
- Write list comprehensions for concise data transformation
- Use slicing and unpacking techniques on sequences
- Understand tuple immutability and when to use tuples over lists
- Work with named tuples for readable data structures
- Perform set operations (union, intersection, difference)
- Use set comprehensions and frozenset for immutable sets

---

## 1. Lists

### 1.1 Creating Lists

```python
# Empty list
empty = []
empty = list()

# List with values
numbers = [1, 2, 3, 4, 5]
mixed = [1, "hello", 3.14, True, None]  # Can mix types
nested = [[1, 2], [3, 4], [5, 6]]

# From other iterables
from_string = list("hello")          # ['h', 'e', 'l', 'l', 'o']
from_range = list(range(5))          # [0, 1, 2, 3, 4]
from_tuple = list((1, 2, 3))         # [1, 2, 3]

# List repetition
zeros = [0] * 5                       # [0, 0, 0, 0, 0]
pattern = [1, 2] * 3                 # [1, 2, 1, 2, 1, 2]
```

### 1.2 List Methods

```python
fruits = ["apple", "banana", "cherry"]

# --- Adding Elements ---
fruits.append("date")           # Add to end: ["apple", "banana", "cherry", "date"]
fruits.insert(1, "blueberry")  # Add at index: ["apple", "blueberry", "banana", "cherry", "date"]
fruits.extend(["elderberry"])   # Add multiple: ["apple", "blueberry", "banana", "cherry", "date", "elderberry"]

# --- Removing Elements ---
fruits.remove("banana")         # Remove first occurrence by value
popped = fruits.pop()           # Remove and return last item: "elderberry"
popped = fruits.pop(0)          # Remove and return item at index: "apple"
del fruits[0]                   # Remove by index: ["cherry", "date"]
fruits.clear()                  # Empty the list: []

# --- Finding Elements ---
numbers = [3, 1, 4, 1, 5, 9, 2, 6, 5]
print(numbers.index(5))         # 4 (first occurrence)
print(numbers.index(5, 5))     # 8 (start searching from index 5)
print(numbers.count(1))        # 2 (occurrences)
print(5 in numbers)            # True

# --- Sorting ---
numbers = [3, 1, 4, 1, 5, 9, 2, 6, 5]
numbers.sort()                  # In-place sort: [1, 1, 2, 3, 4, 5, 5, 6, 9]
numbers.sort(reverse=True)      # Descending: [9, 6, 5, 5, 4, 3, 2, 1, 1]

# Sort by key
words = ["banana", "apple", "cherry", "date"]
words.sort(key=len)             # Sort by length: ['date', 'apple', 'banana', 'cherry']
words.sort(key=str.lower)       # Case-insensitive sort

# sorted() returns new list (doesn't modify original)
new_sorted = sorted(numbers)
new_sorted_desc = sorted(numbers, reverse=True)

# --- Reversing ---
numbers = [1, 2, 3, 4, 5]
numbers.reverse()               # In-place: [5, 4, 3, 2, 1]
reversed_list = list(reversed(numbers))  # Returns iterator

# --- Copying ---
original = [1, 2, 3]
shallow_copy = original.copy()  # Shallow copy
shallow_copy2 = original[:]     # Slice copy (also shallow)
import copy
deep_copy = copy.deepcopy(original)  # Deep copy (for nested lists)

# --- Other Methods ---
numbers = [3, 1, 4, 1, 5]
print(len(numbers))             # 5
print(min(numbers))             # 1
print(max(numbers))             # 5
print(sum(numbers))             # 14
```

### 1.3 List Comprehensions

```python
# Basic syntax: [expression for item in iterable]

# Square numbers
squares = [x**2 for x in range(10)]
print(squares)  # [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]

# With condition: [expression for item in iterable if condition]
evens = [x for x in range(20) if x % 2 == 0]
print(evens)  # [0, 2, 4, 6, 8, 10, 12, 14, 16, 18]

# Transform strings
names = ["alice", "BOB", "charlie"]
cleaned = [name.title() for name in names]
print(cleaned)  # ['Alice', 'Bob', 'Charlie']

# Filter and transform
numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
result = [x**2 for x in numbers if x % 2 == 0]
print(result)  # [4, 16, 36, 64, 100]

# Nested comprehension
matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
flat = [num for row in matrix for num in row]
print(flat)  # [1, 2, 3, 4, 5, 6, 7, 8, 9]

# Matrix transpose
matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
transposed = [[row[i] for row in matrix] for i in range(3)]
print(transposed)  # [[1, 4, 7], [2, 5, 8], [3, 6, 9]]

# Conditional expression (ternary in comprehension)
labels = ["even" if x % 2 == 0 else "odd" for x in range(5)]
print(labels)  # ['even', 'odd', 'even', 'odd', 'even']

# Nested conditions
result = [x for x in range(100) if x % 2 == 0 if x % 3 == 0]
print(result)  # [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90, 96]
```

### 1.4 Slicing

```python
lst = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

# Basic slicing: list[start:stop:step]
print(lst[2:5])      # [2, 3, 4]
print(lst[:5])       # [0, 1, 2, 3, 4]
print(lst[5:])       # [5, 6, 7, 8, 9]
print(lst[::2])      # [0, 2, 4, 6, 8] (every 2nd)
print(lst[::-1])     # [9, 8, 7, 6, 5, 4, 3, 2, 1, 0] (reverse)

# Slice assignment (mutable sequences only!)
lst = [0, 1, 2, 3, 4, 5]
lst[1:3] = [10, 20]      # [0, 10, 20, 3, 4, 5]
lst[::2] = [99, 99, 99]  # [99, 10, 99, 20, 99, 4]
del lst[1:3]              # [99, 99, 4]

# Copy with slicing
original = [1, 2, 3, 4, 5]
copy = original[:]    # Shallow copy
copy[0] = 99
print(original)       # [1, 2, 3, 4, 5] (unchanged)
```

### 1.5 Unpacking

```python
# Basic unpacking
a, b, c = [1, 2, 3]
print(a, b, c)  # 1 2 3

# Star unpacking
first, *rest = [1, 2, 3, 4, 5]
print(first)    # 1
print(rest)     # [2, 3, 4, 5]

first, *middle, last = [1, 2, 3, 4, 5]
print(first)    # 1
print(middle)   # [2, 3, 4]
print(last)     # 5

# Swapping
a, b = 1, 2
a, b = b, a  # Swap without temp variable
print(a, b)  # 2 1

# Nested unpacking
(a, b), (c, d) = [1, 2], [3, 4]
print(a, b, c, d)  # 1 2 3 4

# Ignore values with _
first, _, third = [1, 2, 3]
first, *_, last = [1, 2, 3, 4, 5]
```

### 1.6 Python Lists vs JavaScript Arrays

| Feature | Python List | JavaScript Array |
|---------|------------|-----------------|
| Syntax | `[1, 2, 3]` | `[1, 2, 3]` |
| Heterogeneous | Yes (mixed types) | Yes (mixed types) |
| Slicing | `lst[1:3]` | `arr.slice(1, 3)` |
| Add to end | `append()` | `push()` |
| Remove from end | `pop()` | `pop()` |
| Add at index | `insert()` | `splice()` |
| Remove at index | `pop(i)` or `del` | `splice()` |
| Find index | `index()` | `indexOf()` |
| Include check | `x in lst` | `includes()` |
| Sort (in-place) | `sort()` | `sort()` |
| Reverse (in-place) | `reverse()` | `reverse()` |
| Concatenate | `+` or `extend()` | `concat()` or spread |
| Length | `len(lst)` | `arr.length` |
| Comprehensions | `[x**2 for x in lst]` | `map()` / `filter()` |

### 1.7 Common Patterns

```python
# Flatten a list of lists
nested = [[1, 2], [3, 4], [5, 6]]
flat = [num for sublist in nested for num in sublist]

# Remove duplicates (preserves order)
lst = [1, 2, 2, 3, 3, 3, 4]
unique = list(dict.fromkeys(lst))  # [1, 2, 3, 4]

# Interleave two lists
a = [1, 3, 5]
b = [2, 4, 6]
interleaved = [item for pair in zip(a, b) for item in pair]
print(interleaved)  # [1, 2, 3, 4, 5, 6]

# Chunk a list
def chunk(lst, size):
    return [lst[i:i+size] for i in range(0, len(lst), size)]

print(chunk([1,2,3,4,5,6,7], 3))  # [[1,2,3], [4,5,6], [7]]

# Rotate list
def rotate(lst, n):
    return lst[n:] + lst[:n]

print(rotate([1,2,3,4,5], 2))  # [3, 4, 5, 1, 2]

# Find duplicates
def find_duplicates(lst):
    seen = set()
    duplicates = set()
    for item in lst:
        if item in seen:
            duplicates.add(item)
        seen.add(item)
    return list(duplicates)

print(find_duplicates([1,2,2,3,3,3]))  # [2, 3]

# Merge sorted lists
def merge_sorted(a, b):
    result = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            result.append(a[i])
            i += 1
        else:
            result.append(b[j])
            j += 1
    result.extend(a[i:])
    result.extend(b[j:])
    return result

print(merge_sorted([1,3,5], [2,4,6]))  # [1, 2, 3, 4, 5, 6]
```

---

## 2. Tuples

### 2.1 Creating Tuples

```python
# Tuples are immutable — cannot be modified after creation
point = (10, 20)
# point[0] = 30  # TypeError: 'tuple' does not support item assignment

# Single-element tuple (must have trailing comma)
not_a_tuple = (1)      # This is just an integer: 1
is_a_tuple = (1,)      # This is a tuple: (1,)
print(type(not_a_tuple))  # <class 'int'>
print(type(is_a_tuple))   # <class 'tuple'>

# Empty tuple
empty = ()
empty = tuple()

# Tuple from other iterables
from_list = tuple([1, 2, 3])      # (1, 2, 3)
from_string = tuple("hello")      # ('h', 'e', 'l', 'l', 'o')
from_range = tuple(range(5))      # (0, 1, 2, 3, 4)
```

### 2.2 Tuple Unpacking

```python
# Basic unpacking
x, y, z = (1, 2, 3)
print(x, y, z)  # 1 2 3

# Swap using tuple unpacking
a, b = 1, 2
a, b = b, a  # No temp variable needed

# Star unpacking
first, *rest = (1, 2, 3, 4, 5)
print(first)  # 1
print(rest)   # [2, 3, 4, 5] (note: rest is a list!)

first, *_, last = (1, 2, 3, 4, 5)
print(first)  # 1
print(last)   # 5

# Function return multiple values
def getMinMax(lst):
    return min(lst), max(lst)  # Returns tuple

minimum, maximum = getMinMax([3, 1, 4, 1, 5, 9])
print(f"Min: {minimum}, Max: {maximum}")  # Min: 1, Max: 9
```

### 2.3 Named Tuples

```python
from collections import namedtuple

# Define a named tuple
Point = namedtuple('Point', ['x', 'y'])
# Alternative: Point = namedtuple('Point', 'x y')

# Create instances
p = Point(10, 20)
print(p.x, p.y)      # 10 20
print(p[0], p[1])     # 10 20 (still indexable)
print(p)              # Point(x=10, y=20)

# Named tuples are immutable
# p.x = 30  # AttributeError

# Convert to dict
print(p._asdict())    # {'x': 10, 'y': 20}

# Replace values (creates new tuple)
p2 = p._replace(x=30)
print(p2)             # Point(x=30, y=20)

# More complex named tuples
Employee = namedtuple('Employee', ['name', 'age', 'department', 'salary'])
emp = Employee("Alice", 30, "Engineering", 95000)
print(f"{emp.name} works in {emp.department}")
```

### 2.4 When to Use Tuples vs Lists

| Feature | Tuple | List |
|---------|-------|------|
| Mutability | Immutable | Mutable |
| Syntax | `(1, 2, 3)` | `[1, 2, 3]` |
| Speed | Faster | Slower |
| Memory | Less | More |
| Dict keys | Yes | No |
| Use case | Fixed data | Dynamic data |

```python
# Use tuples for:
# 1. Fixed collections
COLORS = (255, 0, 0)  # RGB values won't change

# 2. Dictionary keys
locations = {
    (40.7128, -74.0060): "New York",
    (51.5074, -0.1278): "London"
}

# 3. Function returns with multiple values
def get_user_info():
    return "Alice", 30, "alice@example.com"  # Returns tuple

name, age, email = get_user_info()

# Use lists for:
# 1. Dynamic collections
items = []
items.append("item1")

# 2. Iteration with modification
numbers = [1, 2, 3, 4, 5]
for i, num in enumerate(numbers):
    numbers[i] = num * 2

# 3. Sorting
data = [3, 1, 4, 1, 5, 9]
data.sort()
```

---

## 3. Sets

### 3.1 Creating Sets

```python
# Empty set (must use set(), not {} which creates empty dict)
empty = set()
not_a_set = {}  # This is a dict!

# Set with values
numbers = {1, 2, 3, 4, 5}
fruits = {"apple", "banana", "cherry"}

# From other iterables
from_list = set([1, 2, 2, 3, 3, 3])  # {1, 2, 3} (removes duplicates)
from_string = set("hello")             # {'h', 'e', 'l', 'o'}
from_range = set(range(5))            # {0, 1, 2, 3, 4}

# Set comprehension
squares = {x**2 for x in range(10)}  # {0, 1, 4, 9, 16, 25, 36, 49, 64, 81}

# Frozen set (immutable set)
frozen = frozenset([1, 2, 3])
# frozen.add(4)  # AttributeError
```

### 3.2 Set Operations

```python
a = {1, 2, 3, 4, 5}
b = {4, 5, 6, 7, 8}

# --- Union (all elements from both) ---
print(a | b)           # {1, 2, 3, 4, 5, 6, 7, 8}
print(a.union(b))      # {1, 2, 3, 4, 5, 6, 7, 8}

# --- Intersection (common elements) ---
print(a & b)                  # {4, 5}
print(a.intersection(b))      # {4, 5}

# --- Difference (elements in a but not in b) ---
print(a - b)                  # {1, 2, 3}
print(a.difference(b))        # {1, 2, 3}

# --- Symmetric Difference (elements in either but not both) ---
print(a ^ b)                          # {1, 2, 3, 6, 7, 8}
print(a.symmetric_difference(b))      # {1, 2, 3, 6, 7, 8}

# --- Subset and Superset ---
a = {1, 2}
b = {1, 2, 3, 4}
print(a.issubset(b))      # True (a is subset of b)
print(a <= b)              # True
print(b.issuperset(a))    # True (b is superset of a)
print(b >= a)              # True

# --- Disjoint (no common elements) ---
a = {1, 2, 3}
b = {4, 5, 6}
print(a.isdisjoint(b))    # True

# --- Update methods (modify in place) ---
a = {1, 2, 3}
a.update([3, 4, 5])       # {1, 2, 3, 4, 5}
a.intersection_update([4, 5, 6])  # {4, 5}
a.difference_update([5])   # {4}
a.symmetric_difference_update({4, 7})  # {7}
```

### 3.3 Set Comprehensions

```python
# Basic set comprehension
evens = {x for x in range(20) if x % 2 == 0}
print(evens)  # {0, 2, 4, 6, 8, 10, 12, 14, 16, 18}

# Transform and deduplicate
words = ["hello", "world", "Hello", "WORLD"]
unique_lower = {word.lower() for word in words}
print(unique_lower)  # {'hello', 'world'}

# Character frequency
def char_freq(s):
    return {c: s.count(c) for c in set(s)}

print(char_freq("hello"))  # {'h': 1, 'e': 1, 'l': 2, 'o': 1}

# Powerset (all subsets)
def powerset(s):
    from itertools import combinations
    return [set(combo) for i in range(len(s)+1) for combo in combinations(s, i)]

print(powerset({1, 2, 3}))
# [set(), {1}, {2}, {3}, {1,2}, {1,3}, {2,3}, {1,2,3}]
```

### 3.4 Use Cases

```python
# 1. Remove duplicates from list
names = ["Alice", "bob", "alice", "BOB"]
unique = {name.lower() for name in names}
print(unique)  # {'alice', 'bob'}

# 2. Fast membership testing
large_list = list(range(1000000))
large_set = set(large_list)

import time
start = time.time()
999999 in large_list    # Slow: O(n)
list_time = time.time() - start

start = time.time()
999999 in large_set     # Fast: O(1)
set_time = time.time() - start

print(f"List search: {list_time:.6f}s")
print(f"Set search: {set_time:.6f}s")

# 3. Find common elements
users_liked = {"Alice", "Bob", "Charlie", "Diana"}
users_shared = {"Bob", "Diana", "Eve", "Frank"}
common = users_liked & users_shared
print(common)  # {'Bob', 'Diana'}

# 4. Set difference for exclusion
all_users = {"Alice", "Bob", "Charlie", "Diana", "Eve"}
active_users = {"Alice", "Charlie", "Eve"}
inactive = all_users - active_users
print(inactive)  # {'Bob', 'Diana'}

# 5. Validate inputs
valid_colors = {"red", "green", "blue", "yellow"}
user_input = "red"
if user_input in valid_colors:
    print("Valid color!")
```

### 3.5 Frozenset

```python
# Frozen sets are immutable sets
fs = frozenset([1, 2, 3, 4, 5])

# Can use as dictionary key
distances = {
    frozenset(["A", "B"]): 10,
    frozenset(["B", "C"]): 20
}

# Can be nested in sets
set_of_frozensets = {frozenset([1, 2]), frozenset([3, 4])}

# Operations return regular sets
result = fs | {6, 7}  # Returns set, not frozenset
print(type(result))   # <class 'set'>
```

### 3.6 Set Performance Comparison

| Operation | List | Set | Dict |
|-----------|------|-----|------|
| Membership test | O(n) | O(1) | O(1) |
| Add element | O(1) | O(1) | O(1) |
| Remove element | O(n) | O(1) | O(1) |
| Union | O(n+m) | O(n+m) | N/A |
| Intersection | O(n*m) | O(min(n,m)) | N/A |

---

## Practice Exercises

```python
# Exercise 1: Remove Duplicates
def remove_duplicates(lst):
    """Remove duplicates while preserving order."""
    return list(dict.fromkeys(lst))

print(remove_duplicates([1,2,2,3,3,3]))  # [1, 2, 3]

# Exercise 2: Flatten Deeply Nested
def deep_flatten(lst):
    """Recursively flatten nested lists."""
    result = []
    for item in lst:
        if isinstance(item, list):
            result.extend(deep_flatten(item))
        else:
            result.append(item)
    return result

print(deep_flatten([1, [2, [3, 4], 5], 6]))  # [1, 2, 3, 4, 5, 6]

# Exercise 3: Matrix Rotation
def rotate_matrix(matrix):
    """Rotate matrix 90 degrees clockwise."""
    return [list(row) for row in zip(*matrix[::-1])]

matrix = [[1,2,3],[4,5,6],[7,8,9]]
print(rotate_matrix(matrix))
# [[7, 4, 1], [8, 5, 2], [9, 6, 3]]

# Exercise 4: Set Operations Summary
def set_operations(a, b):
    """Return all set operations."""
    return {
        "union": a | b,
        "intersection": a & b,
        "difference_a_b": a - b,
        "difference_b_a": b - a,
        "symmetric_diff": a ^ b,
        "a_subset_b": a <= b,
        "b_subset_a": b <= a,
        "disjoint": a.isdisjoint(b)
    }

print(set_operations({1,2,3}, {3,4,5}))

# Exercise 5: Moving Average
def moving_average(lst, window):
    """Calculate moving average."""
    return [sum(lst[i:i+window])/window
            for i in range(len(lst)-window+1)]

print(moving_average([1,2,3,4,5,6], 3))  # [2.0, 3.0, 4.0, 5.0]
```

---

## Interview Questions

1. **What is the difference between `append()` and `extend()`?**
   - `append()` adds one element to the end
   - `extend()` adds all elements from an iterable

2. **How do you flatten a nested list?**
   - List comprehension: `[x for sub in lst for x in sub]`
   - Recursion for deeply nested: `deep_flatten()`

3. **What is the time complexity of common list operations?**
   - `append()`: O(1) amortized
   - `insert(0, x)`: O(n)
   - `pop()`: O(1)
   - `pop(0)`: O(n)
   - `in` membership: O(n)
   - `len()`: O(1)

4. **How do you remove duplicates from a list while preserving order?**
   - `list(dict.fromkeys(lst))` or use a set to track seen items

5. **What is the difference between `sort()` and `sorted()`?**
   - `sort()` modifies the list in-place, returns None
   - `sorted()` returns a new sorted list, original unchanged

6. **Why are tuples faster than lists?**
   - Tuples are immutable, so Python can optimize memory allocation and caching.

7. **Can you have a tuple of lists?**
   - Yes: `([1, 2], [3, 4])` — the tuple is immutable, but the lists inside are mutable.

8. **How do you create a single-element tuple?**
   - Use trailing comma: `(1,)` — not `(1)` which is just an integer.

9. **What is the difference between a set and a frozenset?**
   - Sets are mutable; frozensets are immutable and can be used as dict keys.

10. **How do you remove duplicates from a list?**
    - `list(set(lst))` (doesn't preserve order)
    - `list(dict.fromkeys(lst))` (preserves order)

---

*Next: [Dictionaries and Control Flow](./04-dictionaries-control-flow.md)*
