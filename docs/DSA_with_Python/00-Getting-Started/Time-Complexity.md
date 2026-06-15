# Time Complexity

> Learn to predict how your code scales—before running it. Time complexity is the single most important concept in DSA.

**Phase:** 1 - Foundations | **Time:** 3h

[Back to Index](../README.md) | [Previous: Python for DSA](./Python-For-DSA.md) | [Next: Space Complexity](./Space-Complexity.md)

---

## Table of Contents

1. [What is Time Complexity?](#1-what-is-time-complexity)
2. [Why It Matters](#2-why-it-matters)
3. [The Cooking Analogy](#3-the-cooking-analogy)
4. [How to Measure Time Complexity](#4-how-to-measure-time-complexity)
5. [Common Time Complexities](#5-common-time-complexities)
6. [Growth Rate Comparison](#6-growth-rate-comparison)
7. [Dry Run Examples](#7-dry-run-examples)
8. [Measuring Actual Runtime in Python](#8-measuring-actual-runtime-in-python)
9. [Common Mistakes](#9-common-mistakes)
10. [Interview Questions](#10-interview-questions)

---

## 1. What is Time Complexity?

Time complexity measures **how the number of operations grows** as the input size grows. It does not measure actual time in seconds—it measures the **rate of growth**.

```
Input size (n):     1    2    4     8      16       32
──────────────────────────────────────────────────────
O(1)                1    1    1     1      1        1
O(log n)            1    2    2     3      3        4
O(n)                1    2    4     8      16       32
O(n log n)          1    4    8     24     64       160
O(n²)               1    4    16    64     256      1024
O(2ⁿ)               1    2    4     16     256      65536
O(n!)               1    2    24    40320  huge     huge
```

We use **Big-O notation** to describe time complexity. Big-O gives us the **upper bound**—the worst-case growth rate.

---

## 2. Why It Matters

Consider two algorithms that solve the same problem:

- **Algorithm A:** Takes 10ms for input of size 100
- **Algorithm B:** Takes 1ms for input of size 100

Algorithm B seems faster. But what happens at scale?

```
Input Size │ Algorithm A (O(n)) │ Algorithm B (O(n²))
───────────┼────────────────────┼────────────────────
100        │ 10ms               │ 1ms
1,000      │ 100ms              │ 100ms
10,000     │ 1 second           │ 10 seconds
100,000    │ 10 seconds         │ 100 seconds (1.7 min)
1,000,000  │ 100 seconds        │ 10,000 seconds (2.8 hours!)
```

Algorithm A wins at scale. Time complexity tells us this **without running the code**.

Real-world impact:
- A social media platform with 1 billion users cannot use O(n²) for news feed generation
- A search engine cannot use linear search for every query
- A real-time game cannot afford O(n!) pathfinding

---

## 3. The Cooking Analogy

Think of algorithms like recipes:

```
╔═══════════════════════════════════════════════════════════════╗
║  O(1) - Constant: Grabbing salt from the shelf               ║
║  Same effort whether cooking for 1 or 100 people.            ║
╠═══════════════════════════════════════════════════════════════╣
║  O(log n) - Logarithmic: Finding a word in a dictionary      ║
║  Open to middle, eliminate half. 1000 pages → 10 steps.       ║
╠═══════════════════════════════════════════════════════════════╣
║  O(n) - Linear: Tasting each soup to check seasoning         ║
║  Must taste every bowl. Double the bowls, double the work.    ║
╠═══════════════════════════════════════════════════════════════╣
║  O(n log n) - Linearithmic: Sorting recipes by prep time     ║
║  Efficient sort—merge sort. Pretty good for large cookbooks.  ║
╠═══════════════════════════════════════════════════════════════╣
║  O(n²) - Quadratic: Comparing every dish with every other    ║
║  10 dishes = 45 comparisons. 100 dishes = 4950! Painful.      ║
╠═══════════════════════════════════════════════════════════════╣
║  O(2ⁿ) - Exponential: Tasting every subset of dishes         ║
║  10 dishes = 1024 subsets. 20 dishes = 1 million+. Impossible ║
╠═══════════════════════════════════════════════════════════════╣
║  O(n!) - Factorial: Trying every seating arrangement         ║
║  10 guests = 3.6 million arrangements. Don't try this.        ║
╚═══════════════════════════════════════════════════════════════╝
```

Key insight: **n** is the input size. The function tells you how work grows as **n** grows.

---

## 4. How to Measure Time Complexity

### Step-by-Step Approach

1. **Identify the input:** What is **n**?
2. **Find the basic operation:** What line runs most often?
3. **Count how many times it runs** as a function of **n**
4. **Drop constants and lower-order terms**

### Example 1: Simple Loop

```python
def sum_list(nums: list[int]) -> int:
    total = 0              # O(1) - runs once
    for num in nums:       # O(n) - runs n times
        total += num       # O(1) - runs n times
    return total           # O(1) - runs once

# Total: O(1) + O(n) × O(1) + O(1) = O(n)
# Drop constants: O(n)
```

### Example 2: Nested Loops

```python
def find_pairs(nums: list[int]) -> list[tuple[int, int]]:
    pairs: list[tuple[int, int]] = []
    for i in range(len(nums)):          # O(n)
        for j in range(i + 1, len(nums)):  # O(n) inner, but starts at i+1
            pairs.append((nums[i], nums[j]))  # O(1)
    return pairs

# Total: O(n) × O(n) = O(n²)
```

### Example 3: Divide and Conquer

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

# Each iteration halves the search space
# n → n/2 → n/4 → ... → 1
# Number of steps: log₂(n)
# Time complexity: O(log n)
```

### Example 4: Two Nested Loops with Different Bounds

```python
def example(n: int) -> int:
    count = 0
    for i in range(n):          # O(n)
        for j in range(i):      # O(i) - grows with i
            count += 1          # O(1)
    return count

# Sum of 0 + 1 + 2 + ... + (n-1) = n(n-1)/2
# Drop constants: O(n²)
```

---

## 5. Common Time Complexities

### O(1) — Constant Time

```python
def get_first(nums: list[int]) -> int:
    """Always takes the same time, regardless of input size."""
    return nums[0]

def check_even(n: int) -> bool:
    """Single operation."""
    return n % 2 == 0

def hash_lookup(hashmap: dict[str, int], key: str) -> int:
    """Hash table lookup is O(1) average."""
    return hashmap[key]

# Visual: Flat line
# Operations
#    │ ───────────────────────
#    └────────────────────────── n
```

### O(log n) — Logarithmic Time

```python
def binary_search(arr: list[int], target: int) -> int:
    """Halves the search space each step."""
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

def count_digits(n: int) -> int:
    """Count digits by dividing by 10."""
    count = 0
    while n > 0:
        n //= 10
        count += 1
    return count

# Visual: Slow growth
# Operations
#    │         ╱───────────────
#    │      ╱──
#    │   ╱──
#    │ ╱─
#    └────────────────────────── n
```

### O(n) — Linear Time

```python
def find_max(nums: list[int]) -> int:
    """Must check every element once."""
    max_val = nums[0]
    for num in nums:
        if num > max_val:
            max_val = num
    return max_val

def linear_search(arr: list[int], target: int) -> int:
    """Check each element until found."""
    for i, val in enumerate(arr):
        if val == target:
            return i
    return -1

def count_vowels(s: str) -> int:
    """Check each character."""
    vowels = set("aeiouAEIOU")
    return sum(1 for char in s if char in vowels)

# Visual: Straight line
# Operations
#    │                ╱
#    │             ╱──
#    │          ╱──
#    │       ╱──
#    │    ╱──
#    └────────────────────────── n
```

### O(n log n) — Linearithmic Time

```python
def merge_sort(arr: list[int]) -> list[int]:
    """Efficient divide-and-conquer sort."""
    if len(arr) <= 1:
        return arr
    
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    
    return merge(left, right)

def merge(left: list[int], right: list[int]) -> list[int]:
    result: list[int] = []
    i = j = 0
    
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    
    result.extend(left[i:])
    result.extend(right[j:])
    return result

# Visual: Between linear and quadratic
# Operations
#    │                   ╱──
#    │                ╱──
#    │             ╱──
#    │          ╱──
#    │       ╱──
#    └────────────────────────── n
```

### O(n²) — Quadratic Time

```python
def bubble_sort(arr: list[int]) -> list[int]:
    """Compare every pair."""
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

def find_all_pairs(nums: list[int]) -> list[tuple[int, int]]:
    """Every element with every other element."""
    pairs: list[tuple[int, int]] = []
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            pairs.append((nums[i], nums[j]))
    return pairs

def has_duplicate(matrix: list[list[int]]) -> bool:
    """Check if any two cells have same value."""
    rows, cols = len(matrix), len(matrix[0])
    for i in range(rows):
        for j in range(cols):
            for k in range(rows):
                for l in range(cols):
                    if (i, j) != (k, l) and matrix[i][j] == matrix[k][l]:
                        return True
    return False

# Visual: Steep growth
# Operations
#    │                   ╱
#    │                 ╱─
#    │              ╱──
#    │           ╱──
#    │        ╱──
#    │     ╱──
#    └────────────────────────── n
```

### O(2ⁿ) — Exponential Time

```python
def fibonacci_recursive(n: int) -> int:
    """Classic exponential recursion."""
    if n <= 1:
        return n
    return fibonacci_recursive(n - 1) + fibonacci_recursive(n - 2)

def generate_subsets(nums: list[int]) -> list[list[int]]:
    """Generate all subsets using recursion."""
    if not nums:
        return [[]]
    
    first = nums[0]
    rest_subsets = generate_subsets(nums[1:])
    
    with_first = [[first] + subset for subset in rest_subsets]
    return rest_subsets + with_first

def tower_of_hanoi(n: int, source: str, target: str, auxiliary: str) -> None:
    """Classic exponential problem."""
    if n == 1:
        print(f"Move disk 1 from {source} to {target}")
        return
    tower_of_hanoi(n - 1, source, auxiliary, target)
    print(f"Move disk {n} from {source} to {target}")
    tower_of_hanoi(n - 1, auxiliary, target, source)

# Visual: Explosive growth
# Operations
#    │              ╱──
#    │           ╱──
#    │        ╱──
#    │     ╱──
#    │  ╱──
#    └────────────────────────── n
```

### O(n!) — Factorial Time

```python
def permutations(nums: list[int]) -> list[list[int]]:
    """Generate all permutations."""
    if len(nums) <= 1:
        return [nums]
    
    result: list[list[int]] = []
    for i, num in enumerate(nums):
        remaining = nums[:i] + nums[i + 1:]
        for perm in permutations(remaining):
            result.append([num] + perm)
    return result

def traveling_salesman_brute(distances: list[list[int]]) -> int:
    """Try all permutations of cities."""
    from itertools import permutations
    
    n = len(distances)
    cities = list(range(1, n))
    min_cost = float('inf')
    
    for perm in permutations(cities):
        cost = distances[0][perm[0]]
        for i in range(len(perm) - 1):
            cost += distances[perm[i]][perm[i + 1]]
        cost += distances[perm[-1]][0]
        min_cost = min(min_cost, cost)
    
    return min_cost

# Visual: Nearly vertical
# Operations
#    │       ╱──
#    │     ╱──
#    │   ╱──
#    │ ╱──
#    └────────────────────────── n
```

---

## 6. Growth Rate Comparison

```
n       O(1)    O(log n)  O(n)      O(n log n)  O(n²)      O(2ⁿ)          O(n!)
─────────────────────────────────────────────────────────────────────────────────────
1       1       0         1         0           1          1              1
2       1       1         2         2           4          2              2
4       1       2         4         8           16         16             24
8       1       3         8         24          64         256            40,320
16      1       4         16        64          256        65,536         20,922,789,888,000
32      1       5         32        160         1,024      4,294,967,296  ∞
64      1       6         64        384         4,096      ∞              ∞
128     1       7         128       896         16,384     ∞              ∞
256     1       8         256       2,048       65,536     ∞              ∞
1000    1       10        1,000     10,000      1,000,000  ∞              ∞
10000   1       13        10,000    130,000     100,000,000 ∞             ∞
100000  1       17        100,000   1,700,000   10,000,000,000 ∞          ∞
```

Key observations:
- O(1) and O(log n) are always fast
- O(n) and O(n log n) are acceptable for most problems
- O(n²) becomes slow around n = 10,000
- O(2ⁿ) is impractical beyond n = 25
- O(n!) is impractical beyond n = 12

---

## 7. Dry Run Examples

### Example 1: Nested Loop with Condition

```python
def mystery(n: int) -> int:
    count = 0
    i = 1
    while i <= n:
        j = 1
        while j <= n:
            count += 1
            j *= 2  # j: 1, 2, 4, 8, ... (log n steps)
        i += 1
    return count

# Outer loop: O(n)
# Inner loop: O(log n) because j doubles each time
# Total: O(n × log n) = O(n log n)
```

### Example 2: String Operations

```python
def process_strings(strings: list[str]) -> list[str]:
    result: list[str] = []
    for s in strings:              # O(k) where k = number of strings
        processed = s.upper()       # O(len(s))
        result.append(processed)    # O(1)
    return result

# Let n = total characters across all strings
# Time: O(n)
```

### Example 3: Recursive with Memoization

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib_memo(n: int) -> int:
    if n <= 1:
        return n
    return fib_memo(n - 1) + fib_memo(n - 2)

# Without memoization: O(2ⁿ)
# With memoization: O(n) - each state computed once
```

### Example 4: Linked List Traversal

```python
class ListNode:
    def __init__(self, val: int = 0, next: "ListNode | None" = None):
        self.val = val
        self.next = next

def find_middle(head: ListNode | None) -> ListNode | None:
    """Fast and slow pointer technique."""
    if not head:
        return None
    
    slow = head
    fast = head
    
    while fast and fast.next:
        slow = slow.next  # type: ignore
        fast = fast.next.next
    
    return slow

# Slow pointer traverses n/2 nodes
# Fast pointer traverses n nodes
# Time: O(n)
```

### Example 5: Matrix Operations

```python
def matrix_multiply(
    a: list[list[int]], 
    b: list[list[int]]
) -> list[list[int]]:
    """Standard matrix multiplication."""
    n = len(a)
    result = [[0] * n for _ in range(n)]
    
    for i in range(n):          # O(n)
        for j in range(n):      # O(n)
            for k in range(n):  # O(n)
                result[i][j] += a[i][k] * b[k][j]
    
    return result

# Three nested loops: O(n³)
```

---

## 8. Measuring Actual Runtime in Python

```python
import time
import random

def measure(func, *args, n_runs: int = 5, **kwargs):
    """Measure average execution time."""
    times: list[float] = []
    for _ in range(n_runs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        end = time.perf_counter()
        times.append(end - start)
    return result, sum(times) / len(times)

# Compare O(n) vs O(n²)
def linear_algo(n: int) -> int:
    total = 0
    for i in range(n):
        total += i
    return total

def quadratic_algo(n: int) -> int:
    total = 0
    for i in range(n):
        for j in range(n):
            total += 1
    return total

# Measure at different scales
sizes = [1000, 2000, 4000, 8000]

print("Linear O(n):")
for n in sizes:
    _, avg_time = measure(linear_algo, n)
    print(f"  n={n:>6}: {avg_time:.6f}s")

print("\nQuadratic O(n²):")
for n in sizes:
    _, avg_time = measure(quadratic_algo, n)
    print(f"  n={n:>6}: {avg_time:.6f}s")

# Expected output pattern:
# When n doubles:
#   O(n): time roughly doubles
#   O(n²): time roughly quadruples
```

### Plotting Growth (Conceptual)

```
Runtime (s)
│
│                                    ╱ O(n²)
│                                 ╱──
│                              ╱──
│                           ╱──
│                        ╱──
│                     ╱──
│                  ╱──
│              ╱─────────────────── O(n log n)
│           ╱──
│        ╱──
│     ╱──
│  ╱────────────────────────────── O(n)
│╱
│────────────────────────────────── O(log n)
│─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ O(1)
└────────────────────────────────────── n
```

---

## 9. Common Mistakes

### Mistake 1: Forgetting About Inner Loops

```python
# WRONG: "This is O(n)"
def bad_example(n: int) -> int:
    total = 0
    for i in range(n):      # O(n)
        for j in range(n):  # O(n) - forgot this!
            total += 1
    return total

# CORRECT: This is O(n²)
```

### Mistake 2: Confusing Input Size with Values

```python
# WRONG: "This is O(n)" where n = max_value
def count_up_to(max_val: int) -> int:
    count = 0
    for i in range(max_val):  # O(max_val), not O(n)!
        count += 1
    return count

# CORRECT: Input is max_val, so O(max_val)
```

### Mistake 3: Ignoring Early Exits

```python
# This is O(n) worst case, but O(1) best case
def find_first_negative(nums: list[int]) -> int | None:
    for i, num in enumerate(nums):
        if num < 0:
            return i  # early exit
    return None

# Best case: O(1) - first element is negative
# Worst case: O(n) - no negative or last element
# We typically analyze worst case
```

### Mistake 4: Confusing O(n) with O(2n)

```python
# These are both O(n):
def example_a(n: int) -> int:
    total = 0
    for i in range(n):
        total += i
    for i in range(n):
        total += i
    return total  # O(2n) = O(n)

def example_b(n: int) -> int:
    total = 0
    for i in range(n):
        total += i
    return total  # O(n)

# Both are O(n) - constants are dropped
```

### Mistake 5: Not Considering Python-Specific Costs

```python
# String concatenation in loop is O(n²)
def bad_concat(n: int) -> str:
    result = ""
    for i in range(n):
        result += str(i)  # O(n) each time!
    return result

# Use join() for O(n)
def good_concat(n: int) -> str:
    parts: list[str] = []
    for i in range(n):
        parts.append(str(i))  # O(1) amortized
    return "".join(parts)     # O(n) total
```

---

## 10. Interview Questions

### Q1: What is the time complexity of this code?

```python
def func(n: int) -> int:
    i = 1
    while i < n:
        i *= 2
    return i
```

**Answer:** O(log n). `i` doubles each iteration, so we need log₂(n) iterations.

### Q2: What is the time complexity of this code?

```python
def func(n: int) -> int:
    count = 0
    i = n
    while i > 0:
        for j in range(n):
            count += 1
        i //= 2
    return count
```

**Answer:** O(n log n). Outer loop runs log₂(n) times (halving i). Inner loop runs n times. Total: n × log n.

### Q3: Is O(n + n²) the same as O(n²)?

**Answer:** Yes. We keep only the highest-order term. O(n + n²) = O(n²).

### Q4: What is the best time complexity for sorting an array of n integers?

**Answer:** O(n log n) for comparison-based sorts. Non-comparison sorts (like counting sort) can achieve O(n) under certain conditions.

### Q5: Can an algorithm have different time complexities for the same input size?

**Answer:** Yes. We analyze best case, average case, and worst case separately. For example:
- Binary search: O(1) best, O(log n) worst
- Quick sort: O(n log n) average, O(n²) worst

### Q6: How do you determine time complexity of a recursive function?

**Answer:**
1. Write the recurrence relation: T(n) = aT(n/b) + O(f(n))
2. Use the Master Theorem or recursion tree
3. Examples:
   - Binary search: T(n) = T(n/2) + O(1) → O(log n)
   - Merge sort: T(n) = 2T(n/2) + O(n) → O(n log n)
   - Fibonacci: T(n) = T(n-1) + T(n-2) + O(1) → O(2ⁿ)

---

## Quick Reference

```
┌─────────────────┬─────────────────────────────────────────┐
│ Complexity      │ When You See It                         │
├─────────────────┼─────────────────────────────────────────┤
│ O(1)            │ Direct access, hash lookups, arithmetic │
│ O(log n)        │ Binary search, divide and conquer       │
│ O(n)            │ Single loop, linear scan                │
│ O(n log n)      │ Efficient sorting, divide and conquer   │
│ O(n²)           │ Nested loops, brute force comparisons   │
│ O(2ⁿ)           │ Recursion without memoization, subsets  │
│ O(n!)           │ Permutations, brute force arrangements  │
└─────────────────┴─────────────────────────────────────────┘
```

---

*Time complexity analysis is a skill. Practice it on every function you write.*

**Next: [Space Complexity](./Space-Complexity.md) →**
