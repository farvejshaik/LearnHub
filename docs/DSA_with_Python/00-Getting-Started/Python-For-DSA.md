# Python for DSA

> A focused review of Python features most relevant to Data Structures and Algorithms. This is not a Python tutorial—it's a DSA survival guide.

**Phase:** 1 - Foundations | **Time:** 4h

[Back to Index](../README.md) | [Previous: Overview](./README.md) | [Next: Time Complexity](./Time-Complexity.md)

---

## Table of Contents

1. [Data Structures Review](#1-data-structures-review)
2. [Built-in Functions for DSA](#2-built-in-functions-for-dsa)
3. [Slicing Mastery](#3-slicing-mastery)
4. [List Comprehensions](#4-list-comprehensions)
5. [Time Complexity of Python Operations](#5-time-complexity-of-python-operations)
6. [Common Python Tricks for Interviews](#6-common-python-tricks-for-interviews)
7. [Memory Layout of Python Data Structures](#7-memory-layout-of-python-data-structures)
8. [Practice Exercises](#8-practice-exercises)

---

## 1. Data Structures Review

### Lists

Lists are dynamic arrays. They are the most used data structure in DSA interviews.

```python
# Creating lists
numbers: list[int] = [1, 2, 3, 4, 5]
mixed: list[int | str] = [1, "two", 3, "four"]
empty: list[int] = []

# Accessing elements - O(1)
first = numbers[0]       # 1
last = numbers[-1]       # 5
middle = numbers[2]      # 3

# Modifying elements - O(1)
numbers[0] = 10          # [10, 2, 3, 4, 5]

# Appending - O(1) amortized
numbers.append(6)        # [10, 2, 3, 4, 5, 6]

# Inserting at index - O(n)
numbers.insert(2, 99)    # [10, 2, 99, 3, 4, 5, 6]

# Removing - O(n) for value, O(1) for last
numbers.remove(99)       # removes first occurrence of 99
popped = numbers.pop()   # removes and returns last element
del numbers[0]           # removes element at index 0

# Slicing - O(k) where k is slice size
subset = numbers[1:4]    # [2, 3, 4]

# Checking membership - O(n)
exists = 3 in numbers    # True

# Length - O(1)
length = len(numbers)    # 5

# Sorting - O(n log n)
numbers.sort()           # in-place sort
sorted_nums = sorted(numbers)  # returns new list

# Reversing - O(n)
numbers.reverse()        # in-place reverse
reversed_nums = numbers[::-1]  # returns new list
```

### Dictionaries

Hash maps. The backbone of many algorithm optimizations.

```python
# Creating dictionaries
hashmap: dict[str, int] = {"apple": 1, "banana": 2, "cherry": 3}
empty: dict[str, int] = {}

# Accessing - O(1) average
value = hashmap["apple"]           # 1
safe_value = hashmap.get("date", 0)  # 0 (default if key missing)

# Modifying - O(1) average
hashmap["date"] = 4               # add new key
hashmap["apple"] = 10             # update existing key
del hashmap["banana"]             # delete key

# Checking key existence - O(1) average
has_key = "apple" in hashmap      # True

# Iterating - O(n)
for key in hashmap:
    print(key, hashmap[key])

for key, value in hashmap.items():
    print(f"{key}: {value}")

# Common pattern: counting occurrences
def count_chars(s: str) -> dict[str, int]:
    freq: dict[str, int] = {}
    for char in s:
        freq[char] = freq.get(char, 0) + 1
    return freq

# Using collections.Counter (preferred)
from collections import Counter

def count_chars_v2(s: str) -> dict[str, int]:
    return dict(Counter(s))
```

### Sets

Hash sets. Uniqueness and O(1) membership testing.

```python
# Creating sets
unique_nums: set[int] = {1, 2, 3, 4, 5}
from_list: set[int] = set([1, 2, 2, 3, 3, 3])  # {1, 2, 3}
empty: set[int] = set()  # NOT {} (that's an empty dict)

# Adding - O(1) average
unique_nums.add(6)
unique_nums.add(1)  # no effect, already exists

# Removing - O(1) average
unique_nums.discard(6)   # doesn't raise error if missing
unique_nums.remove(3)    # raises KeyError if missing

# Membership testing - O(1) average
is_present = 4 in unique_nums  # True

# Set operations - O(len(s))
a: set[int] = {1, 2, 3, 4}
b: set[int] = {3, 4, 5, 6}

union = a | b                    # {1, 2, 3, 4, 5, 6}
intersection = a & b             # {3, 4}
difference = a - b               # {1, 2}
symmetric_diff = a ^ b           # {1, 2, 5, 6}
is_subset = {1, 2}.issubset(a)   # True
is_superset = a.issuperset({1})  # True

# Frozen sets (immutable, hashable)
frozen: frozenset[int] = frozenset([1, 2, 3])
```

### Tuples

Immutable lists. Used as dictionary keys and for unpacking.

```python
# Creating tuples
point: tuple[int, int] = (3, 4)
single: tuple[int] = (1,)  # comma required for single element
nested: tuple[tuple[int, int], str] = ((1, 2), "hello")

# Accessing - O(1)
x = point[0]  # 3
y = point[1]  # 4

# Unpacking
x, y = point
a, b, c = (1, 2, 3)

# Swapping (Pythonic)
a, b = b, a

# Named tuples (readable tuples)
from collections import namedtuple

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p.x, p.y)  # 3 4

# Tuples as dict keys (immutable = hashable)
grid: dict[tuple[int, int], str] = {
    (0, 0): "origin",
    (1, 0): "right",
    (0, 1): "up",
}
```

---

## 2. Built-in Functions for DSA

### sorted()

Returns a new sorted list. Does not modify the original.

```python
# Basic sorting
numbers = [3, 1, 4, 1, 5, 9, 2, 6]
ascending = sorted(numbers)         # [1, 1, 2, 3, 4, 5, 6, 9]
descending = sorted(numbers, reverse=True)  # [9, 6, 5, 4, 3, 2, 1, 1]

# Custom key function
words = ["banana", "apple", "cherry", "date"]
by_length = sorted(words, key=len)  # ['date', 'apple', 'banana', 'cherry']

# Sorting with complex keys
students = [
    {"name": "Alice", "grade": 90},
    {"name": "Bob", "grade": 85},
    {"name": "Charlie", "grade": 95},
]
by_grade = sorted(students, key=lambda s: s["grade"])

# Multi-level sorting
data = [(1, "b"), (2, "a"), (1, "a")]
result = sorted(data, key=lambda x: (x[0], x[1]))
# [(1, "a"), (1, "b"), (2, "a")]

# Using operator module (faster for simple keys)
from operator import itemgetter
by_grade_fast = sorted(students, key=itemgetter("grade"))
```

### enumerate()

Adds an index to each element. Avoids manual counter variables.

```python
# Instead of this:
fruits = ["apple", "banana", "cherry"]
i = 0
for fruit in fruits:
    print(f"{i}: {fruit}")
    i += 1

# Do this:
for i, fruit in enumerate(fruits):
    print(f"{i}: {fruit}")

# Starting from a custom index
for i, fruit in enumerate(fruits, start=1):
    print(f"{i}: {fruit}")

# Finding index and value simultaneously
def find_first_negative(numbers: list[int]) -> tuple[int, int] | None:
    for i, num in enumerate(numbers):
        if num < 0:
            return (i, num)
    return None

# Using enumerate in list comprehensions
indexed = [(i, val) for i, val in enumerate([10, 20, 30])]
# [(0, 10), (1, 20), (2, 30)]
```

### zip()

Combines multiple iterables element-wise.

```python
# Basic zipping
names = ["Alice", "Bob", "Charlie"]
grades = [90, 85, 95]
combined = list(zip(names, grades))
# [("Alice", 90), ("Bob", 85), ("Charlie", 95)]

# In a loop
for name, grade in zip(names, grades):
    print(f"{name}: {grade}")

# Dictionary from two lists
names = ["Alice", "Bob", "Charlie"]
scores = [90, 85, 95]
gradebook = dict(zip(names, scores))
# {"Alice": 90, "Bob": 85, "Charlie": 95}

# Unzipping
pairs = [("Alice", 90), ("Bob", 85), ("Charlie", 95)]
names, grades = zip(*pairs)
# names = ("Alice", "Bob", "Charlie")
# grades = (90, 85, 95)

# Matrix transpose using zip
matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
]
transposed = [list(row) for row in zip(*matrix)]
# [[1, 4, 7], [2, 5, 8], [3, 6, 9]]

# Strict mode (Python 3.10+) - raises error on mismatch
zip(names, grades, strict=True)
```

### map() and filter()

Functional programming tools. List comprehensions are often preferred for readability.

```python
# map() applies a function to every element
numbers = [1, 2, 3, 4, 5]
doubled = list(map(lambda x: x * 2, numbers))
# [2, 4, 6, 8, 10]

# Equivalent with list comprehension (preferred)
doubled = [x * 2 for x in numbers]

# filter() keeps elements where function returns True
evens = list(filter(lambda x: x % 2 == 0, numbers))
# [2, 4]

# Equivalent with list comprehension (preferred)
evens = [x for x in numbers if x % 2 == 0]

# Combining map and filter
result = list(map(lambda x: x ** 2, filter(lambda x: x % 2 == 0, numbers)))
# [4, 16]

# With comprehension (more readable)
result = [x ** 2 for x in numbers if x % 2 == 0]
```

### Other Essential Built-ins

```python
# any() and all()
numbers = [2, 4, 6, 8, 10]
all_even = all(x % 2 == 0 for x in numbers)  # True
any_negative = any(x < 0 for x in numbers)    # False

# min() and max() with key
words = ["banana", "apple", "cherry"]
shortest = min(words, key=len)  # "apple"
longest = max(words, key=len)   # "cherry"

# sum()
total = sum(range(1, 101))  # 5050

# reversed() returns an iterator
nums = [1, 2, 3]
for num in reversed(nums):
    print(num)  # 3, 2, 1

# isinstance() for type checking
def process(value: int | str) -> str:
    if isinstance(value, int):
        return f"Number: {value}"
    return f"String: {value}"
```

---

## 3. Slicing Mastery

Slicing syntax: `list[start:stop:step]`

```python
# Basic slicing - O(k) where k = stop - start
nums = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

nums[2:5]      # [2, 3, 4]
nums[:5]       # [0, 1, 2, 3, 4] (from start)
nums[5:]       # [5, 6, 7, 8, 9] (to end)
nums[:]        # [0, 1, 2, ..., 9] (full copy)

# Step
nums[::2]      # [0, 2, 4, 6, 8] (every 2nd element)
nums[1::2]     # [1, 3, 5, 7, 9] (odd indices)

# Negative step (reverses direction)
nums[::-1]     # [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
nums[::-2]     # [9, 7, 5, 3, 1]

# Negative indices
nums[-3:]      # [7, 8, 9] (last 3 elements)
nums[:-3]      # [0, 1, 2, 3, 4, 5, 6] (all except last 3)
nums[-4:-1]    # [6, 7, 8]

# Slicing is safe (no IndexError)
nums[100:200]  # [] (empty list, no error)
nums[5:2]      # [] (empty list, no error)

# Common slicing patterns
def rotate_list(nums: list[int], k: int) -> list[int]:
    """Rotate list right by k positions."""
    if not nums:
        return nums
    k = k % len(nums)
    return nums[-k:] + nums[:-k]

# Remove duplicates from sorted list
def remove_duplicates_sorted(nums: list[int]) -> list[int]:
    return list(set(nums))

# Sliding window using slicing
def max_sum_subarray(nums: list[int], k: int) -> int:
    """Find maximum sum of k consecutive elements."""
    if len(nums) < k:
        return 0
    window_sum = sum(nums[:k])
    max_sum = window_sum
    for i in range(k, len(nums)):
        window_sum += nums[i] - nums[i - k]
        max_sum = max(max_sum, window_sum)
    return max_sum

# Matrix slicing
matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
]

# Extract sub-matrix
sub = [row[0:2] for row in matrix[0:2]]
# [[1, 2], [4, 5]]

# Extract column
col = [row[1] for row in matrix]
# [2, 5, 8]
```

---

## 4. List Comprehensions

Concise way to create lists. Preferred over map/filter in most cases.

```python
# Basic syntax: [expression for item in iterable if condition]

# Squares
squares = [x ** 2 for x in range(10)]
# [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]

# With condition
evens = [x for x in range(20) if x % 2 == 0]
# [0, 2, 4, 6, 8, 10, 12, 14, 16, 18]

# Nested loops
pairs = [(x, y) for x in range(3) for y in range(3)]
# [(0,0), (0,1), (0,2), (1,0), (1,1), (1,2), (2,0), (2,1), (2,2)]

# Flattening a 2D list
matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
flat = [num for row in matrix for num in row]
# [1, 2, 3, 4, 5, 6, 7, 8, 9]

# Conditional expression (ternary in comprehension)
labels = ["even" if x % 2 == 0 else "odd" for x in range(5)]
# ["even", "odd", "even", "odd", "even"]

# Dictionary comprehension
word_lengths = {word: len(word) for word in ["hello", "world", "python"]}
# {"hello": 5, "world": 5, "python": 6}

# Set comprehension
unique_lengths = {len(word) for word in ["hello", "world", "python"]}
# {5, 6}

# Generator expression (lazy evaluation)
sum_of_squares = sum(x ** 2 for x in range(1000000))
# Memory efficient for large datasets

# Nested list comprehension
transposed = [[row[i] for row in matrix] for i in range(3)]
# [[1, 4, 7], [2, 5, 8], [3, 6, 9]]

# Real-world example: parsing input
def parse_grid(grid: list[str]) -> list[list[int]]:
    return [list(map(int, row.split())) for row in grid]

# Real-world example: building adjacency list
def build_graph(edges: list[tuple[int, int]], n: int) -> dict[int, list[int]]:
    graph: dict[int, list[int]] = {i: [] for i in range(n)}
    for u, v in edges:
        graph[u].append(v)
        graph[v].append(u)
    return graph
```

---

## 5. Time Complexity of Python Operations

Understanding the actual cost of Python operations is critical.

```
┌──────────────────────────┬─────────────────┬─────────────┐
│ Operation                │ Average Case    │ Worst Case  │
├──────────────────────────┼─────────────────┼─────────────┤
│ Index access (list)      │ O(1)            │ O(1)        │
│ Index access (dict)      │ O(1)            │ O(n)        │
│ Append (list)            │ O(1) amortized  │ O(n)        │
│ Insert at index (list)   │ O(n)            │ O(n)        │
│ Delete by value (list)   │ O(n)            │ O(n)        │
│ Delete by index (list)   │ O(n)            │ O(n)        │
│ Pop last (list)          │ O(1)            │ O(1)        │
│ Pop arbitrary (list)     │ O(n)            │ O(n)        │
│ Membership (list)        │ O(n)            │ O(n)        │
│ Membership (set)         │ O(1)            │ O(n)        │
│ Membership (dict)        │ O(1)            │ O(n)        │
│ Dict lookup              │ O(1)            │ O(n)        │
│ Dict insert              │ O(1)            │ O(n)        │
│ Set add                  │ O(1)            │ O(n)        │
│ String concatenation     │ O(n)            │ O(n)        │
│ Slicing                  │ O(k)            │ O(k)        │
│ Sorting                  │ O(n log n)      │ O(n log n)  │
│ Min/Max                  │ O(n)            │ O(n)        │
└──────────────────────────┴─────────────────┴─────────────┘
```

```python
import time

def measure_time(func, *args, **kwargs):
    """Measure execution time of a function."""
    start = time.perf_counter()
    result = func(*args, **kwargs)
    end = time.perf_counter()
    return result, end - start

# Comparing operations
n = 100000

# List vs Set membership
nums_list = list(range(n))
nums_set = set(range(n))

target = n - 1  # worst case: last element

_, list_time = measure_time(lambda: target in nums_list)
_, set_time = measure_time(lambda: target in nums_set)

print(f"List membership: {list_time:.6f}s")   # ~0.001s
print(f"Set membership: {set_time:.8f}s")      # ~0.000001s

# Dict vs List lookup
data_list = list(range(n))
data_dict = {i: i for i in range(n)}

_, list_time = measure_time(lambda: data_list[n - 1])
_, dict_time = measure_time(lambda: data_dict[n - 1])

print(f"List index: {list_time:.8f}s")     # very fast
print(f"Dict lookup: {dict_time:.8f}s")    # also very fast

# String concatenation: O(n²) vs O(n)
def concat_bad(n: int) -> str:
    result = ""
    for i in range(n):
        result += str(i)  # O(n) each time
    return result

def concat_good(n: int) -> str:
    parts: list[str] = []
    for i in range(n):
        parts.append(str(i))  # O(1) amortized
    return "".join(parts)  # O(n) total

_, bad_time = measure_time(concat_bad, 10000)
_, good_time = measure_time(concat_good, 10000)

print(f"Bad concat: {bad_time:.6f}s")    # much slower
print(f"Good concat: {good_time:.6f}s")  # much faster
```

---

## 6. Common Python Tricks for Interviews

### Trick 1: Swap Without Temp Variable

```python
a, b = 5, 10
a, b = b, a  # a=10, b=5
```

### Trick 2: Default Dictionary

```python
from collections import defaultdict

# Counting
graph: dict[str, list[str]] = defaultdict(list)
graph["A"].append("B")
graph["A"].append("C")
# graph = {"A": ["B", "C"]}

# Counting occurrences
counter: dict[str, int] = defaultdict(int)
for char in "hello":
    counter[char] += 1
# counter = {"h": 1, "e": 1, "l": 2, "o": 1}
```

### Trick 3: Deque for O(1) Pop Front

```python
from collections import deque

# List pop(0) is O(n), deque.popleft() is O(1)
queue: deque[int] = deque([1, 2, 3, 4, 5])
queue.popleft()  # 1, O(1)
queue.append(6)  # O(1)
```

### Trick 4: Counter for Frequency Analysis

```python
from collections import Counter

def is_anagram(s: str, t: str) -> bool:
    return Counter(s) == Counter(t)

# Most common elements
text = "abracadabra"
freq = Counter(text)
top_2 = freq.most_common(2)  # [('a', 5), ('b', 2)]
```

### Trick 5: Heaps for Top-K Problems

```python
import heapq

# Find k largest elements
nums = [3, 1, 4, 1, 5, 9, 2, 6]
top_3 = heapq.nlargest(3, nums)  # [9, 6, 5]

# Min-heap (default)
heap = [3, 1, 4, 1, 5]
heapq.heapify(heap)
smallest = heapq.heappop(heap)  # 1

# Max-heap using negation
max_heap = [-x for x in nums]
heapq.heapify(max_heap)
largest = -heapq.heappop(max_heap)  # 9
```

### Trick 6: Bit Manipulation

```python
# Check if power of 2
def is_power_of_two(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0

# Get bit at position (0-indexed from right)
def get_bit(num: int, pos: int) -> bool:
    return bool(num & (1 << pos))

# Set bit at position
def set_bit(num: int, pos: int) -> int:
    return num | (1 << pos)

# Toggle bit at position
def toggle_bit(num: int, pos: int) -> int:
    return num ^ (1 << pos)
```

### Trick 7: Two Pointers on Sorted Data

```python
def two_sum_sorted(nums: list[int], target: int) -> tuple[int, int]:
    """Find two numbers that add up to target in sorted array."""
    left, right = 0, len(nums) - 1
    while left < right:
        current_sum = nums[left] + nums[right]
        if current_sum == target:
            return (left, right)
        elif current_sum < target:
            left += 1
        else:
            right -= 1
    return (-1, -1)
```

### Trick 8: Early Exit with Generator

```python
def has_duplicates(nums: list[int]) -> bool:
    seen: set[int] = set()
    for num in nums:
        if num in seen:
            return True  # early exit
        seen.add(num)
    return False

# Or more Pythonic
def has_duplicates_v2(nums: list[int]) -> bool:
    return len(nums) != len(set(nums))
```

---

## 7. Memory Layout of Python Data Structures

```
LIST IN MEMORY (Dynamic Array)
┌───────────────────────────────────────────────────┐
│ Object Header │ Size │ Reference Count │ ...      │
├───────────────────────────────────────────────────┤
│ [0] ──────────→ int object (1)                    │
│ [1] ──────────→ int object (2)                    │
│ [2] ──────────→ int object (3)                    │
│ [3] ──────────→ int object (4)                    │
│ [4] ──────────→ int object (5)                    │
│ [5] ──────────→ (allocated but unused)            │
│ [6] ──────────→ (allocated but unused)            │
└───────────────────────────────────────────────────┘
List over-allocates to make append O(1) amortized.

DICT IN MEMORY (Hash Table)
┌───────────────────────────────────────────────────┐
│ Hash Table (array of entries)                     │
├───────────────────────────────────────────────────┤
│ Index 0: (hash, key, value)                       │
│ Index 1: EMPTY                                    │
│ Index 2: (hash, key, value)                       │
│ Index 3: (hash, key, value)                       │
│ Index 4: EMPTY                                    │
│ Index 5: (hash, key, value)                       │
│ Index 6: EMPTY                                    │
│ Index 7: (hash, key, value)                       │
└───────────────────────────────────────────────────┘
~2/3 full for performance. Open addressing for collisions.

SET IN MEMORY (Hash Table without values)
┌───────────────────────────────────────────────────┐
│ Similar to dict, but stores only keys             │
├───────────────────────────────────────────────────┤
│ Index 0: hash, key                                │
│ Index 1: EMPTY                                    │
│ Index 2: hash, key                                │
│ ...                                               │
└───────────────────────────────────────────────────┘

TUPLE IN MEMORY (Immutable)
┌───────────────────────────────────────────────────┐
│ Object Header │ Size │ Elements (fixed)           │
├───────────────────────────────────────────────────┤
│ [0] ──────────→ int object (1)                    │
│ [1] ──────────→ int object (2)                    │
│ [2] ──────────→ int object (3)                    │
└───────────────────────────────────────────────────┘
Cannot add/remove elements after creation.
```

```python
import sys

# Checking memory usage
nums_list = [1, 2, 3, 4, 5]
nums_tuple = (1, 2, 3, 4, 5)
nums_set = {1, 2, 3, 4, 5}
nums_dict = {1: "a", 2: "b", 3: "c", 4: "d", 5: "e"}

print(f"List: {sys.getsizeof(nums_list)} bytes")     # ~88 bytes
print(f"Tuple: {sys.getsizeof(nums_tuple)} bytes")   # ~80 bytes
print(f"Set: {sys.getsizeof(nums_set)} bytes")       # ~216 bytes
print(f"Dict: {sys.getsizeof(nums_dict)} bytes")     # ~232 bytes

# For large collections, memory grows differently
large_list = list(range(1000))
large_tuple = tuple(range(1000))
large_set = set(range(1000))

print(f"Large list: {sys.getsizeof(large_list)} bytes")   # ~8056 bytes
print(f"Large tuple: {sys.getsizeof(large_tuple)} bytes") # ~8008 bytes
print(f"Large set: {sys.getsizeof(large_set)} bytes")     # ~32768+ bytes
```

---

## 8. Practice Exercises

### Exercise 1: Two Sum
Given a list of integers and a target, return indices of two numbers that add up to target.

```python
def two_sum(nums: list[int], target: int) -> tuple[int, int]:
    """
    Return indices of two numbers that add up to target.
    
    >>> two_sum([2, 7, 11, 15], 9)
    (0, 1)
    >>> two_sum([3, 2, 4], 6)
    (1, 2)
    """
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return (seen[complement], i)
        seen[num] = i
    return (-1, -1)
```

### Exercise 2: Valid Palindrome
Check if a string is a palindrome (alphanumeric characters only, case-insensitive).

```python
def is_palindrome(s: str) -> bool:
    """
    Check if string is a valid palindrome.
    
    >>> is_palindrome("A man, a plan, a canal: Panama")
    True
    >>> is_palindrome("race a car")
    False
    """
    cleaned = ''.join(c.lower() for c in s if c.isalnum())
    return cleaned == cleaned[::-1]
```

### Exercise 3: Flatten Nested List
Write a function that flattens an arbitrarily nested list.

```python
def flatten(nested: list) -> list:
    """
    Flatten a nested list.
    
    >>> flatten([1, [2, [3, 4], 5], 6])
    [1, 2, 3, 4, 5, 6]
    >>> flatten([[1, 2], [3, [4, [5]]]])
    [1, 2, 3, 4, 5]
    """
    result: list = []
    for item in nested:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result
```

### Exercise 4: Word Frequency
Count the frequency of each word in a sentence, ignoring case and punctuation.

```python
from collections import Counter

def word_frequency(text: str) -> dict[str, int]:
    """
    Count word frequency in text.
    
    >>> word_frequency("the cat sat on the mat the cat")
    {'the': 3, 'cat': 2, 'sat': 1, 'on': 1, 'mat': 1}
    """
    words = text.lower().split()
    cleaned = [word.strip(".,!?;:\"'") for word in words]
    return dict(Counter(cleaned))
```

### Exercise 5: Matrix Transpose
Write a function that transposes a matrix (list of lists).

```python
def transpose(matrix: list[list[int]]) -> list[list[int]]:
    """
    Transpose a matrix.
    
    >>> transpose([[1, 2, 3], [4, 5, 6]])
    [[1, 4], [2, 5], [3, 6]]
    """
    if not matrix:
        return []
    return [[row[i] for row in matrix] for i in range(len(matrix[0]))]
```

### Exercise 6: Group Anagrams
Group strings that are anagrams of each other.

```python
from collections import defaultdict

def group_anagrams(words: list[str]) -> list[list[str]]:
    """
    Group anagrams together.
    
    >>> group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])
    [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
    """
    groups: dict[str, list[str]] = defaultdict(list)
    for word in words:
        key = ''.join(sorted(word))
        groups[key].append(word)
    return list(groups.values())
```

### Exercise 7: Sliding Window Maximum
Find the maximum value in each sliding window of size k.

```python
from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    """
    Find max in each window of size k.
    
    >>> max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3)
    [3, 3, 5, 5, 6, 7]
    """
    result: list[int] = []
    dq: deque[int] = deque()
    
    for i in range(len(nums)):
        while dq and dq[0] < i - k + 1:
            dq.popleft()
        while dq and nums[dq[-1]] < nums[i]:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])
    
    return result
```

### Exercise 8: Rotate Image
Rotate a matrix 90 degrees clockwise in-place.

```python
def rotate_matrix(matrix: list[list[int]]) -> None:
    """
    Rotate matrix 90 degrees clockwise in-place.
    
    >>> m = [[1,2,3],[4,5,6],[7,8,9]]
    >>> rotate_matrix(m)
    >>> m
    [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
    """
    n = len(matrix)
    # Transpose
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    # Reverse each row
    for row in matrix:
        row.reverse()
```

---

## Key Takeaways

1. **Lists** are your default dynamic array; use them for most problems
2. **Dicts and Sets** give you O(1) lookup—use them to optimize
3. **Tuples** are immutable and hashable—use as dict keys
4. **List comprehensions** are preferred over map/filter for readability
5. **`sorted()` with `key`** is powerful for custom sorting
6. **`enumerate()` and `zip()`** make loops cleaner
7. **Understand operation costs**—a wrong choice can change O(n) to O(n²)

---

*Practice these until they become second nature. You'll use them in every DSA problem.*

**Next: [Time Complexity](./Time-Complexity.md) →**
