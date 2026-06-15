# Big-O Notation

> The formal language for describing algorithm efficiency. Master this, and you can analyze any algorithm you encounter.

**Phase:** 1 - Foundations | **Time:** 3h

[Back to Index](../README.md) | [Previous: Space Complexity](./Space-Complexity.md) | [Next: Problem-Solving Framework](./Problem-Solving-Framework.md)

---

## Table of Contents

1. [Formal Definition of Big-O](#1-formal-definition-of-big-o)
2. [Big-O, Big-Theta, Big-Omega](#2-big-o-big-theta-big-omega)
3. [How to Calculate Big-O](#3-how-to-calculate-big-o)
4. [Rules of Big-O](#4-rules-of-big-o)
5. [Best, Average, Worst Case](#5-best-average-worst-case)
6. [Amortized Analysis](#6-amortized-analysis)
7. [ASCII Diagrams](#7-ascii-diagrams)
8. [20 Practice Examples with Solutions](#8-20-practice-examples-with-solutions)
9. [Interview Questions](#9-interview-questions)

---

## 1. Formal Definition of Big-O

**Big-O notation** describes an upper bound on the growth rate of a function.

```
f(n) = O(g(n)) means:
  There exist positive constants c and n₀ such that:
  f(n) ≤ c × g(n) for all n ≥ n₀

In plain English:
  f(n) grows no faster than g(n) (up to a constant factor)
```

### Visual Intuition

```
f(n)
│
│                          ╱ g(n) × c  (upper bound)
│                       ╱──
│                    ╱──
│                 ╱──
│              ╱──
│           ╱──    ╱── f(n)  (actual function)
│        ╱──   ╱──
│     ╱──  ╱──
│  ╱──╱──
│╱──
│── n₀ (after this point, f(n) ≤ c × g(n))
└───────────────────────────────────────── n
```

### Examples

```python
# f(n) = 3n + 5
# Is f(n) = O(n)?
# Yes! Choose c = 4, n₀ = 5
# 3n + 5 ≤ 4n for all n ≥ 5

# f(n) = n² + 3n + 10
# Is f(n) = O(n)?
# No! For any c, n² will eventually exceed c × n
# Is f(n) = O(n²)?
# Yes! Choose c = 2, n₀ = 5
# n² + 3n + 10 ≤ 2n² for all n ≥ 5

# f(n) = 100
# Is f(n) = O(1)?
# Yes! Choose c = 100, n₀ = 1
# 100 ≤ 100 × 1 for all n ≥ 1
```

---

## 2. Big-O, Big-Theta, Big-Omega

```
┌──────────────────────────────────────────────────────────────┐
│ Notation │ Meaning          │ Symbol │ Use When              │
├──────────────────────────────────────────────────────────────┤
│ Big-O    │ Upper bound      │ O(g(n))│ "At most this fast"   │
│ Big-Ω    │ Lower bound      │ Ω(g(n))│ "At least this slow"  │
│ Big-Θ    │ Tight bound      │ Θ(g(n))│ "Exactly this fast"   │
└──────────────────────────────────────────────────────────────┘
```

### Big-O (Upper Bound)

```python
# Linear search is O(n)
# It might find the element in O(1), but it COULD take O(n)
def linear_search(arr: list[int], target: int) -> int:
    for i, val in enumerate(arr):
        if val == target:
            return i
    return -1

# This is also O(n²) (a loose upper bound)
# But O(n) is a tighter, more useful bound
```

### Big-Ω (Lower Bound)

```python
# Linear search is Ω(1)
# It COULD find the element immediately
def linear_search(arr: list[int], target: int) -> int:
    for i, val in enumerate(arr):
        if val == target:
            return i
    return -1

# Any comparison-based search is Ω(log n) at best
# (you need at least log n comparisons)
```

### Big-Θ (Tight Bound)

```python
# Binary search is Θ(log n)
# It ALWAYS takes exactly log n comparisons
def binary_search(arr: list[int], target: int) -> int:
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

# Every iteration halves the search space
# Number of iterations: log₂(n) (exactly)
# So it's Θ(log n) - both O(log n) and Ω(log n)
```

### When to Use Which

```
In interviews and most practical contexts:
→ Use Big-O (O) for everything
→ It's the standard convention
→ People understand it universally

Use Big-Θ when:
→ You want to emphasize tight bounds
→ Analyzing algorithms with same best/worst case
→ Academic papers and formal analysis

Use Big-Ω when:
→ Proving lower bounds
→ Showing a problem CANNOT be solved faster
→ Theoretical computer science
```

---

## 3. How to Calculate Big-O

### Step-by-Step Method

```
1. Identify the input and what "n" represents
2. Find the basic operation (the one that runs most)
3. Count how many times it executes in terms of n
4. Drop constants and lower-order terms
5. Express in Big-O notation
```

### Example 1: Single Loop

```python
def find_max(nums: list[int]) -> int:
    max_val = nums[0]          # O(1) - runs once
    for num in nums:           # O(n) - runs n times
        if num > max_val:      # O(1) - runs n times
            max_val = num      # O(1) - runs at most n times
    return max_val             # O(1) - runs once

# Total: O(1) + O(n) + O(n) + O(1) = O(n)
```

### Example 2: Nested Loops

```python
def all_pairs(nums: list[int]) -> list[tuple[int, int]]:
    pairs: list[tuple[int, int]] = []
    for i in range(len(nums)):          # O(n)
        for j in range(i + 1, len(nums)):  # O(n) but starts at i+1
            pairs.append((nums[i], nums[j]))  # O(1)
    return pairs

# Inner loop runs: (n-1) + (n-2) + ... + 1 = n(n-1)/2
# Total: O(n²)
```

### Example 3: Multiple Independent Loops

```python
def process(nums: list[int]) -> int:
    total = 0
    for num in nums:           # O(n)
        total += num
    
    for num in nums:           # O(n) - separate loop
        total *= 2
    
    return total

# Total: O(n) + O(n) = O(2n) = O(n)
# Constants are dropped
```

### Example 4: Loop with Doubling

```python
def mystery(n: int) -> int:
    i = 1
    count = 0
    while i < n:         # O(log n) - i doubles each time
        count += 1
        i *= 2
    return count

# i: 1, 2, 4, 8, ..., 2^k where 2^k ≥ n
# k = log₂(n)
# Total: O(log n)
```

### Example 5: Two Different Inputs

```python
def process_two(a: list[int], b: list[int]) -> int:
    total = 0
    for x in a:          # O(len(a))
        total += x
    for y in b:          # O(len(b))
        total += y
    return total

# If we call it as process_two(list1, list2):
# Time: O(len(a) + len(b))
# Often written as O(m + n) where m = len(a), n = len(b)
```

---

## 4. Rules of Big-O

### Rule 1: Drop Constants

```python
# O(2n) = O(n)
for i in range(n):
    x += 1
for i in range(n):
    y += 1

# O(n/2) = O(n)
for i in range(0, n, 2):
    x += 1

# O(100) = O(1)
for i in range(100):
    x += 1
```

### Rule 2: Drop Lower-Order Terms

```python
# O(n² + n) = O(n²)
for i in range(n):
    for j in range(n):
        x += 1
for i in range(n):
    y += 1

# O(n + log n) = O(n)
for i in range(n):
    x += 1
i = 1
while i < n:
    i *= 2
```

### Rule 3: Different Inputs = Different Variables

```python
def func(a: list[int], b: list[int]) -> int:
    for x in a:          # O(len(a))
        pass
    for y in b:          # O(len(b))
        pass
    return 0

# NOT O(n) - use O(a + b) where a = len(a), b = len(b)

def func2(a: list[int], b: list[int]) -> int:
    for x in a:          # O(len(a))
        for y in b:      # O(len(b))
            pass
    return 0

# O(a × b), NOT O(n²)
```

### Rule 4: Multiplicative Rules

```python
# Sequential operations: ADD
# O(f(n)) + O(g(n)) = O(f(n) + g(n))

# Nested operations: MULTIPLY
# O(f(n)) × O(g(n)) = O(f(n) × g(n))

# Example:
def example(n: int) -> None:
    # O(n) outer loop
    for i in range(n):
        # O(n) inner loop
        for j in range(n):
            # O(log n) operation
            x = 1
            while x < n:
                x *= 2

# Total: O(n × n × log n) = O(n² log n)
```

### Rule 5: Logarithm Base Doesn't Matter

```python
# O(log₂ n) = O(log₁₀ n) = O(ln n)
# Because: logₐ n = log_b n / log_b a
# The base is just a constant factor

# All of these are O(log n):
import math

def log_base2(n: int) -> int:
    count = 0
    x = 1
    while x < n:
        x *= 2
        count += 1
    return count

def log_base10(n: int) -> int:
    count = 0
    x = 1
    while x < n:
        x *= 10
        count += 1
    return count

def log_math(n: int) -> float:
    return math.log2(n) if n > 0 else 0
```

---

## 5. Best, Average, Worst Case

```
┌───────────────────────────────────────────────────────────────┐
│                                                               │
│  Best Case (Ω)    →  Minimum time for any input of size n    │
│  Worst Case (O)   →  Maximum time for any input of size n    │
│  Average Case (Θ) →  Expected time over all inputs of size n │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

### Example: Linear Search

```python
def linear_search(arr: list[int], target: int) -> int:
    for i, val in enumerate(arr):
        if val == target:
            return i
    return -1

# Best case: O(1) - target is first element
# Worst case: O(n) - target is last or not present
# Average case: O(n) - on average, check half the elements

# arr = [1, 2, 3, 4, 5], target = 1 → 1 comparison (best)
# arr = [1, 2, 3, 4, 5], target = 5 → 5 comparisons (worst)
# arr = [1, 2, 3, 4, 5], target = 3 → 3 comparisons (average-ish)
```

### Example: Binary Search

```python
def binary_search(arr: list[int], target: int) -> int:
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

# Best case: O(1) - target is at middle
# Worst case: O(log n) - need to halve until found or empty
# Average case: O(log n) - same growth rate
```

### Example: Insertion Sort

```python
def insertion_sort(arr: list[int]) -> list[int]:
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

# Best case: O(n) - already sorted (inner while loop never runs)
# Worst case: O(n²) - reverse sorted (inner while runs i times)
# Average case: O(n²) - on average, inner loop runs i/2 times
```

### Which Case to Analyze

```
Interview convention:
→ Always state worst case
→ Mention best/average if relevant

Production code:
→ Average case often most practical
→ Worst case for safety-critical systems

Algorithm design:
→ Prove lower bounds (best case)
→ Design for worst case
```

---

## 6. Amortized Analysis

Amortized analysis averages the cost over a sequence of operations.

### Dynamic Array (Python list) Amortized O(1) Append

```
n elements appended, but some trigger resizing:

Append #  │ Size │ Copy Cost │ Total Cost
──────────┼──────┼───────────┼───────────
1         │ 1    │ 0         │ 1
2         │ 2    │ 1         │ 2
3         │ 4    │ 2         │ 3
4         │ 4    │ 0         │ 1
5         │ 8    │ 4         │ 5
6         │ 8    │ 0         │ 1
7         │ 8    │ 0         │ 1
8         │ 8    │ 0         │ 1
9         │ 16   │ 8         │ 9

Total cost for 9 appends: 1+2+3+1+5+1+1+1+9 = 24
Average cost per append: 24/9 ≈ 2.67

This is O(1) amortized!
```

```python
# Python's list.append is O(1) amortized
# Individual operations may be O(n) due to resizing
# But over many operations, it averages to O(1)

def demonstrate_amortized() -> None:
    import sys
    
    lst: list[int] = []
    prev_size = sys.getsizeof(lst)
    
    for i in range(100):
        lst.append(i)
        new_size = sys.getsizeof(lst)
        if new_size != prev_size:
            print(f"Size {i}: {prev_size} → {new_size} bytes (resized)")
            prev_size = new_size

# Output shows exponential resizing:
# Size 0: 56 → 88 bytes
# Size 5: 88 → 120 bytes
# Size 9: 120 → 184 bytes
# ...
```

### Union-Find Amortized Analysis

```python
class UnionFind:
    """Union-Find with path compression and union by rank."""
    
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
    
    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])  # path compression
        return self.parent[x]
    
    def union(self, x: int, y: int) -> bool:
        px, py = self.find(x), self.find(y)
        if px == py:
            return False
        
        if self.rank[px] < self.rank[py]:
            px, py = py, px
        self.parent[py] = px
        if self.rank[px] == self.rank[py]:
            self.rank[px] += 1
        
        return True

# Individual operations: O(log n) worst case
# m operations on n elements: O(m × α(n)) amortized
# α(n) is the inverse Ackermann function (practically ≤ 4)
# So effectively O(m) for all practical inputs!
```

---

## 7. ASCII Diagrams

### Growth Rate Comparison

```
Operations
│
│                                              ╱ O(n!)
│                                           ╱──
│                                        ╱──
│                                     ╱──
│                                  ╱──
│                               ╱──
│                            ╱──
│                         ╱──
│                      ╱──         ╱ O(2ⁿ)
│                   ╱──         ╱──
│                ╱──         ╱──
│             ╱──         ╱──
│          ╱──         ╱──
│       ╱──         ╱──
│    ╱──         ╱──
│ ╱──         ╱──
│╱         ╱──           ╱ O(n²)
│       ╱──          ╱──
│    ╱──          ╱──
│ ╱──          ╱──
│╱          ╱──         ╱ O(n log n)
│       ╱──         ╱──
│    ╱──         ╱──
│ ╱──         ╱──
│╱         ╱──          ╱ O(n)
│      ╱──          ╱──
│   ╱──          ╱──
│╱──          ╱──
│──────────────────── O(log n)
│──────────────────────────────────────────────── O(1)
└──────────────────────────────────────────────────── n
```

### Logarithmic Scale

```
n          log₂(n)    log₁₀(n)
──────────────────────────────
1          0          0
2          1          0.3
4          2          0.6
8          3          0.9
16         4          1.2
32         5          1.5
64         6          1.8
128        7          2.1
256        8          2.4
512        9          2.7
1024       10         3.0
1,000,000  20         6.0
1,000,000,000 30     9.0

Key insight: log grows incredibly slowly!
Even a billion elements → only 30 steps in binary search.
```

### Sorting Algorithm Comparison

```
┌──────────────────┬────────────┬────────────┬─────────────┐
│ Algorithm        │ Best       │ Average    │ Worst       │
├──────────────────┼────────────┼────────────┼─────────────┤
│ Bubble Sort      │ O(n)       │ O(n²)      │ O(n²)       │
│ Selection Sort   │ O(n²)      │ O(n²)      │ O(n²)       │
│ Insertion Sort   │ O(n)       │ O(n²)      │ O(n²)       │
│ Merge Sort       │ O(n log n) │ O(n log n) │ O(n log n)  │
│ Quick Sort       │ O(n log n) │ O(n log n) │ O(n²)       │
│ Heap Sort        │ O(n log n) │ O(n log n) │ O(n log n)  │
│ Tim Sort         │ O(n)       │ O(n log n) │ O(n log n)  │
└──────────────────┴────────────┴────────────┴─────────────┘
```

### Data Structure Operation Complexities

```
┌──────────────────┬────────┬────────┬────────┬────────┬────────┐
│ Operation        │ Array  │ Hash   │ BST    │ Heap   │ Graph  │
│                  │        │ Table  │ (bal.) │        │ (adj.) │
├──────────────────┼────────┼────────┼────────┼────────┼────────┤
│ Access           │ O(1)   │ O(1)*  │ O(n)   │ O(1)   │ -      │
│ Search           │ O(n)   │ O(1)*  │ O(logn)│ O(n)   │ O(V+E) │
│ Insert           │ O(n)   │ O(1)*  │ O(logn)│ O(logn)│ O(1)   │
│ Delete           │ O(n)   │ O(1)*  │ O(logn)│ O(logn)│ O(E)   │
│ Min/Max          │ O(n)   │ O(n)   │ O(logn)│ O(1)   │ -      │
│ Successor        │ O(n)   │ O(n)   │ O(1)   │ O(logn)│ -      │
└──────────────────┴────────┴────────┴────────┴────────┴────────┘
* = average case, amortized for dynamic arrays
```

---

## 8. 20 Practice Examples with Solutions

### Example 1: Simple Loop

```python
def example1(n: int) -> int:
    count = 0
    for i in range(n):
        count += 1
    return count

# Answer: O(n)
# Analysis: Single loop running n times
```

### Example 2: Nested Loop

```python
def example2(n: int) -> int:
    count = 0
    for i in range(n):
        for j in range(n):
            count += 1
    return count

# Answer: O(n²)
# Analysis: Two nested loops, each running n times
```

### Example 3: Half Nested Loop

```python
def example3(n: int) -> int:
    count = 0
    for i in range(n):
        for j in range(i, n):
            count += 1
    return count

# Answer: O(n²)
# Analysis: Sum of (n-i) for i=0 to n-1 = n(n+1)/2 = O(n²)
```

### Example 4: Doubling Loop

```python
def example4(n: int) -> int:
    count = 0
    i = 1
    while i < n:
        for j in range(n):
            count += 1
        i *= 2
    return count

# Answer: O(n log n)
# Analysis: Outer loop runs log₂(n) times, inner runs n times
```

### Example 5: Triple Nested

```python
def example5(n: int) -> int:
    count = 0
    for i in range(n):
        for j in range(n):
            for k in range(n):
                count += 1
    return count

# Answer: O(n³)
# Analysis: Three nested loops, each running n times
```

### Example 6: Two Separate Loops

```python
def example6(n: int) -> int:
    count = 0
    for i in range(n):
        count += 1
    for i in range(n):
        count += 1
    return count

# Answer: O(n)
# Analysis: O(n) + O(n) = O(2n) = O(n)
```

### Example 7: Early Exit

```python
def example7(nums: list[int]) -> bool:
    for num in nums:
        if num < 0:
            return True
    return False

# Answer: O(n)
# Analysis: Worst case scans entire array. Best case O(1).
```

### Example 8: Binary Search

```python
def example8(arr: list[int], target: int) -> int:
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

# Answer: O(log n)
# Analysis: Search space halves each iteration
```

### Example 9: Matrix Traversal

```python
def example9(matrix: list[list[int]]) -> int:
    rows, cols = len(matrix), len(matrix[0])
    count = 0
    for i in range(rows):
        for j in range(cols):
            count += matrix[i][j]
    return count

# Answer: O(m × n) where m = rows, n = cols
# Analysis: Visit each cell exactly once
```

### Example 10: Recursive Fibonacci

```python
def example10(n: int) -> int:
    if n <= 1:
        return n
    return example10(n - 1) + example10(n - 2)

# Answer: O(2ⁿ)
# Analysis: Each call branches into two, creating exponential calls
```

### Example 11: Memoized Fibonacci

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def example11(n: int) -> int:
    if n <= 1:
        return n
    return example11(n - 1) + example11(n - 2)

# Answer: O(n)
# Analysis: Each value from 0 to n computed exactly once
```

### Example 12: String Concatenation

```python
def example12(n: int) -> str:
    result = ""
    for i in range(n):
        result += str(i)
    return result

# Answer: O(n²)
# Analysis: String concatenation creates new string each time
# Each concatenation copies previous result: 1+2+3+...+n = O(n²)
```

### Example 13: String Join

```python
def example13(n: int) -> str:
    parts: list[str] = []
    for i in range(n):
        parts.append(str(i))
    return "".join(parts)

# Answer: O(n)
# Analysis: Append is O(1) amortized, join is O(n)
```

### Example 14: Hash Map Build

```python
def example14(nums: list[int]) -> dict[int, int]:
    freq: dict[int, int] = {}
    for num in nums:
        freq[num] = freq.get(num, 0) + 1
    return freq

# Answer: O(n)
# Analysis: Single loop with O(1) hash operations
```

### Example 15: Set Intersection

```python
def example15(a: list[int], b: list[int]) -> set[int]:
    set_a = set(a)           # O(len(a))
    return {x for x in b if x in set_a}  # O(len(b))

# Answer: O(len(a) + len(b))
# Analysis: Building set is O(a), iterating b is O(b)
```

### Example 16: Matrix Multiplication

```python
def example16(a: list[list[int]], b: list[list[int]]) -> list[list[int]]:
    n = len(a)
    result = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            for k in range(n):
                result[i][j] += a[i][k] * b[k][j]
    return result

# Answer: O(n³)
# Analysis: Three nested loops over n elements
```

### Example 17: Power Function

```python
def example17(base: int, exp: int) -> int:
    result = 1
    for _ in range(exp):
        result *= base
    return result

# Answer: O(exp)
# Analysis: Linear in the exponent, not the base
```

### Example 18: Fast Power

```python
def example18(base: int, exp: int) -> int:
    if exp == 0:
        return 1
    if exp % 2 == 0:
        half = example18(base, exp // 2)
        return half * half
    return base * example18(base, exp - 1)

# Answer: O(log exp)
# Analysis: Exponent halves each recursive call
```

### Example 19: Bubble Sort

```python
def example19(arr: list[int]) -> list[int]:
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

# Answer: O(n²)
# Analysis: Two nested loops, even with early termination
```

### Example 20: Catalan Numbers

```python
def example20(n: int) -> int:
    if n <= 1:
        return 1
    result = 0
    for i in range(n):
        result += example20(i) * example20(n - 1 - i)
    return result

# Answer: O(4ⁿ / √n) ≈ O(2.99ⁿ)
# Analysis: Catalan numbers grow exponentially
# Better approach: O(n) using DP or formula
```

---

## 9. Interview Questions

### Q1: What is the difference between O(n) and O(2n)?

**Answer:** They are the same! Big-O drops constant factors. O(2n) = O(n).

### Q2: Can an algorithm have multiple Big-O complexities?

**Answer:** Yes, for different cases:
- Best case: O(1)
- Worst case: O(n)
- Average case: O(n/2) = O(n)

### Q3: What is the time complexity of accessing an element in a Python dictionary?

**Answer:** O(1) average, O(n) worst case (hash collision). In practice, O(1) almost always.

### Q4: Is merge sort always O(n log n)?

**Answer:** Yes! Merge sort has Θ(n log n) in all cases (best, average, worst). This is its advantage over quicksort.

### Q5: How do you analyze recursive algorithms?

**Answer:**
1. Write the recurrence: T(n) = aT(n/b) + f(n)
2. Use Master Theorem:
   - If f(n) = O(n^(log_b(a) - ε)): T(n) = Θ(n^(log_b(a)))
   - If f(n) = Θ(n^(log_b(a))): T(n) = Θ(n^(log_b(a)) × log n)
   - If f(n) = Ω(n^(log_b(a) + ε)): T(n) = Θ(f(n))

### Q6: What is the Master Theorem?

**Answer:** For recurrences of the form T(n) = aT(n/b) + O(n^c):
- If c < log_b(a): T(n) = Θ(n^(log_b(a)))
- If c = log_b(a): T(n) = Θ(n^c × log n)
- If c > log_b(a): T(n) = Θ(n^c)

Examples:
- Binary search: T(n) = T(n/2) + O(1) → a=1, b=2, c=0 → O(log n)
- Merge sort: T(n) = 2T(n/2) + O(n) → a=2, b=2, c=1 → O(n log n)
- Strassen: T(n) = 7T(n/2) + O(n²) → O(n^2.807)

### Q7: Can an O(n²) algorithm be faster than O(n log n)?

**Answer:** Yes, for small n. Constants and lower-order terms matter for small inputs. Big-O describes asymptotic behavior as n → ∞.

### Q8: What is the complexity of Python's sort?

**Answer:** O(n log n) average and worst case (Tim Sort). O(n) best case (already sorted).

### Q9: How does space complexity affect time complexity?

**Answer:** There's often a trade-off. Using more space (like a hash map) can reduce time complexity. For example:
- Two Sum: O(n²) time O(1) space → O(n) time O(n) space

### Q10: What should I say in an interview when asked about complexity?

**Answer:** Always state:
1. What "n" represents
2. Time complexity (usually worst case)
3. Space complexity (auxiliary)
4. Brief justification

Example: "This algorithm is O(n) time and O(n) space, where n is the length of the input array. We iterate through the array once and use a hash map to store seen values."

---

## Quick Reference Card

```
┌──────────────────────────────────────────────────────────────┐
│                   BIG-O QUICK REFERENCE                      │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  O(1)      Constant        Hash lookup, array index         │
│  O(log n)  Logarithmic     Binary search, balanced BST      │
│  O(n)      Linear          Single loop, linear scan         │
│  O(n log n) Linearithmic   Merge sort, heap sort            │
│  O(n²)     Quadratic       Nested loops, bubble sort        │
│  O(2ⁿ)     Exponential     Subsets, naive recursion         │
│  O(n!)     Factorial       Permutations, TSP brute force    │
│                                                              │
│  Rules:                                                      │
│  1. Drop constants: O(2n) = O(n)                            │
│  2. Drop lower terms: O(n² + n) = O(n²)                    │
│  3. Different inputs = different variables                   │
│  4. Sequential: ADD complexities                             │
│  5. Nested: MULTIPLY complexities                            │
│  6. Log base doesn't matter: O(log₂ n) = O(log n)          │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

*Big-O notation is the foundation of algorithm analysis. Practice analyzing every function you write.*

**Next: [Problem-Solving Framework](./Problem-Solving-Framework.md) →**
