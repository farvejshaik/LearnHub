# Space Complexity

> Time complexity tells you how fast your algorithm runs. Space complexity tells you how much memory it uses. Both matter.

**Phase:** 1 - Foundations | **Time:** 2h

[Back to Index](../README.md) | [Previous: Time Complexity](./Time-Complexity.md) | [Next: Big-O Notation](./Big-O-Notation.md)

---

## Table of Contents

1. [What is Space Complexity?](#1-what-is-space-complexity)
2. [Auxiliary Space vs Total Space](#2-auxiliary-space-vs-total-space)
3. [Common Space Complexities](#3-common-space-complexities)
4. [Stack Space in Recursion](#4-stack-space-in-recursion)
5. [In-Place Algorithms](#5-in-place-algorithms)
6. [Examples with Python Code](#6-examples-with-python-code)
7. [Memory Layout Diagrams](#7-memory-layout-diagrams)
8. [Practice Exercises](#8-practice-exercises)

---

## 1. What is Space Complexity?

Space complexity measures **how much extra memory** an algorithm uses relative to its input size. Like time complexity, we use Big-O notation.

```
Input: An array of n integers

Algorithm A: Creates a copy of the array
  → Space: O(n)

Algorithm B: Uses only a few variables
  → Space: O(1)

Algorithm C: Creates a hash map of all elements
  → Space: O(n)
```

**Why it matters:**
- Mobile devices have limited memory
- Servers handle millions of concurrent requests
- Embedded systems have strict memory constraints
- A memory leak can crash a production system

---

## 2. Auxiliary Space vs Total Space

```
┌─────────────────────────────────────────────────────────────┐
│                    TOTAL SPACE                               │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              INPUT SPACE                             │   │
│  │  Memory used to store the input data                 │   │
│  │  Example: array of n integers = O(n)                 │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              AUXILIARY SPACE                         │   │
│  │  Extra memory used by the algorithm                  │   │
│  │  (excluding input storage)                           │   │
│  │  Example: temp variables, recursive stack            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              OUTPUT SPACE                            │   │
│  │  Memory used to store the result                     │   │
│  │  Example: returning a sorted array = O(n)            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**In interviews, we usually discuss auxiliary space** (extra space beyond input and output).

### Examples

```python
# Space: O(1) auxiliary
# - Input: n integers = O(n)
# - Extra: 1 variable (total) = O(1)
# - Total: O(n)
def sum_array(nums: list[int]) -> int:
    total = 0
    for num in nums:
        total += num
    return total

# Space: O(n) auxiliary
# - Input: n integers = O(n)
# - Extra: new array of n integers = O(n)
# - Total: O(n) + O(n) = O(n)
def create_copy(nums: list[int]) -> list[int]:
    return nums[:]

# Space: O(1) auxiliary (in-place)
# - Input: n integers = O(n)
# - Extra: 1 temp variable = O(1)
# - Total: O(n)
def reverse_in_place(nums: list[int]) -> None:
    left, right = 0, len(nums) - 1
    while left < right:
        nums[left], nums[right] = nums[right], nums[left]
        left += 1
        right -= 1
```

---

## 3. Common Space Complexities

### O(1) — Constant Space

```python
def find_max(nums: list[int]) -> int:
    """Uses only a fixed number of variables."""
    max_val = nums[0]      # 1 variable
    for num in nums:
        if num > max_val:   # 1 variable
            max_val = num
    return max_val

def swap(a: int, b: int) -> tuple[int, int]:
    """In-place swap."""
    return b, a

def is_palindrome(s: str) -> bool:
    """Two pointers, no extra data structures."""
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True
```

### O(n) — Linear Space

```python
def count_frequencies(nums: list[int]) -> dict[int, int]:
    """Hash map stores up to n unique elements."""
    freq: dict[int, int] = {}
    for num in nums:
        freq[num] = freq.get(num, 0) + 1
    return freq

def create_prefix_sum(nums: list[int]) -> list[int]:
    """Prefix sum array of size n+1."""
    prefix = [0] * (len(nums) + 1)
    for i in range(len(nums)):
        prefix[i + 1] = prefix[i] + nums[i]
    return prefix

def words_to_set(words: list[str]) -> set[str]:
    """Set of up to n words."""
    return set(words)
```

### O(n²) — Quadratic Space

```python
def create_adjacency_matrix(n: int) -> list[list[bool]]:
    """n×n matrix for graph representation."""
    return [[False] * n for _ in range(n)]

def matrix_multiply(
    a: list[list[int]], 
    b: list[list[int]]
) -> list[list[int]]:
    """Result matrix is n×n."""
    n = len(a)
    result = [[0] * n for _ in range(n)]
    # ... multiplication logic ...
    return result
```

### O(log n) — Logarithmic Space

```python
def binary_search(arr: list[int], target: int) -> int:
    """Only uses variables that split the range."""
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

def count_bits(n: int) -> int:
    """Divides by 2 repeatedly."""
    count = 0
    while n > 0:
        n >>= 1
        count += 1
    return count
```

---

## 4. Stack Space in Recursion

Every recursive call adds a frame to the call stack. This counts toward space complexity.

```
RECURSIVE CALL STACK (factorial(5))

┌─────────────────┐
│ factorial(1)    │  ← base case, returns 1
├─────────────────┤
│ factorial(2)    │  ← waits for factorial(1)
├─────────────────┤
│ factorial(3)    │  ← waits for factorial(2)
├─────────────────┤
│ factorial(4)    │  ← waits for factorial(3)
├─────────────────┤
│ factorial(5)    │  ← initial call
└─────────────────┘

Stack depth: 5 → O(n) space
```

### Recursive Examples

```python
def factorial(n: int) -> int:
    """O(n) space due to recursion stack."""
    if n <= 1:
        return 1
    return n * factorial(n - 1)

# factorial(5) call stack:
# factorial(5) → factorial(4) → factorial(3) → factorial(2) → factorial(1)
# 5 frames on stack: O(n) space

def fibonacci(n: int) -> int:
    """O(n) space due to recursion stack (not counting重复 computation)."""
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

# fibonacci(5) creates a tree of calls:
#                    fib(5)
#                   /      \
#              fib(4)      fib(3)
#             /    \       /    \
#         fib(3)  fib(2) fib(2) fib(1)
#         /  \
#     fib(2) fib(1)
#
# Maximum stack depth: O(n)
# Total calls: O(2ⁿ) (without memoization)

def tree_height(node: TreeNode | None) -> int:
    """O(h) space where h = height of tree."""
    if not node:
        return 0
    return 1 + max(tree_height(node.left), tree_height(node.right))

# Balanced tree: O(log n) space
# Skewed tree: O(n) space
```

### Converting Recursion to Iteration

```python
# Recursive: O(n) stack space
def sum_recursive(nums: list[int], index: int = 0) -> int:
    if index >= len(nums):
        return 0
    return nums[index] + sum_recursive(nums, index + 1)

# Iterative: O(1) auxiliary space
def sum_iterative(nums: list[int]) -> int:
    total = 0
    for num in nums:
        total += num
    return total

# Recursive: O(n) stack space
def power(base: int, exp: int) -> int:
    if exp == 0:
        return 1
    if exp % 2 == 0:
        half = power(base, exp // 2)
        return half * half
    return base * power(base, exp - 1)

# Tail-recursive: could be optimized to O(1) in languages that support TCO
def power_tail(base: int, exp: int, acc: int = 1) -> int:
    if exp == 0:
        return acc
    if exp % 2 == 0:
        return power_tail(base * base, exp // 2, acc)
    return power_tail(base, exp - 1, acc * base)
```

---

## 5. In-Place Algorithms

In-place algorithms use O(1) extra space. They modify the input directly.

```python
# IN-PLACE: O(1) auxiliary space
def reverse_array(arr: list[int]) -> None:
    """Reverse array using two pointers."""
    left, right = 0, len(arr) - 1
    while left < right:
        arr[left], arr[right] = arr[right], arr[left]
        left += 1
        right -= 1

# NOT IN-PLACE: O(n) auxiliary space
def reverse_array_copy(arr: list[int]) -> list[int]:
    """Return new reversed array."""
    return arr[::-1]

# IN-PLACE: O(1) auxiliary space
def remove_duplicates_sorted(arr: list[int]) -> int:
    """Remove duplicates from sorted array in-place.
    Returns new length."""
    if not arr:
        return 0
    
    write = 1
    for read in range(1, len(arr)):
        if arr[read] != arr[read - 1]:
            arr[write] = arr[read]
            write += 1
    
    return write

# IN-PLACE: O(1) auxiliary space
def move_zeroes(nums: list[int]) -> None:
    """Move all zeroes to end while maintaining order."""
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1

# IN-PLACE: O(1) auxiliary space
def DutchNationalFlag(nums: list[int]) -> None:
    """Sort array of 0s, 1s, and 2s in-place."""
    low, mid, high = 0, 0, len(nums) - 1
    
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1
```

### In-Place vs Out-of-Place Trade-offs

```
┌────────────────────┬──────────────────┬──────────────────┐
│ Operation          │ In-Place         │ Out-of-Place     │
├────────────────────┼──────────────────┼──────────────────┤
│ Space              │ O(1)             │ O(n)             │
│ Mutates input?     │ Yes              │ No               │
│ Safe for original? │ No               │ Yes              │
│ Code complexity    │ Often higher     │ Often simpler    │
│ Cache performance  │ Better           │ Worse            │
└────────────────────┴──────────────────┴──────────────────┘
```

---

## 6. Examples with Python Code

### Example 1: Two Sum

```python
# Approach 1: Brute force - O(n²) time, O(1) space
def two_sum_brute(nums: list[int], target: int) -> tuple[int, int]:
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return (i, j)
    return (-1, -1)

# Approach 2: Hash map - O(n) time, O(n) space
def two_sum_hash(nums: list[int], target: int) -> tuple[int, int]:
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return (seen[complement], i)
        seen[num] = i
    return (-1, -1)

# Trade-off: O(n²) time + O(1) space  vs  O(n) time + O(n) space
```

### Example 2: Power of Two

```python
# Approach 1: Iterative - O(log n) time, O(1) space
def is_power_of_two_iter(n: int) -> bool:
    if n <= 0:
        return False
    while n > 1:
        if n % 2 != 0:
            return False
        n //= 2
    return True

# Approach 2: Bit manipulation - O(1) time, O(1) space
def is_power_of_two_bit(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0
```

### Example 3: Flatten Array

```python
# Approach 1: Recursive - O(n) time, O(d) stack space (d = depth)
def flatten_recursive(nested: list) -> list:
    result: list = []
    for item in nested:
        if isinstance(item, list):
            result.extend(flatten_recursive(item))
        else:
            result.append(item)
    return result

# Approach 2: Iterative with stack - O(n) time, O(n) space
def flatten_iterative(nested: list) -> list:
    result: list = []
    stack: list = [nested]
    
    while stack:
        current = stack.pop()
        if isinstance(current, list):
            stack.extend(reversed(current))
        else:
            result.append(current)
    
    return result

# Both have O(n) auxiliary space, but recursion uses stack frames
```

### Example 4: Matrix Rotation

```python
# In-place rotation - O(n²) time, O(1) space
def rotate_90_clockwise(matrix: list[list[int]]) -> None:
    n = len(matrix)
    
    # Transpose
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    
    # Reverse each row
    for row in matrix:
        row.reverse()

# Out-of-place rotation - O(n²) time, O(n²) space
def rotate_90_clockwise_copy(matrix: list[list[int]]) -> list[list[int]]:
    n = len(matrix)
    return [[matrix[n - 1 - j][i] for j in range(n)] for i in range(n)]
```

### Example 5: Palindrome Check

```python
# O(1) auxiliary space (ignoring input)
def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True

# O(n) auxiliary space (creating new string)
def is_palindrome_copy(s: str) -> bool:
    cleaned = ''.join(c.lower() for c in s if c.isalnum())
    return cleaned == cleaned[::-1]
```

---

## 7. Memory Layout Diagrams

### Variable Memory

```
x = 42
y = "hello"
z = [1, 2, 3]

┌──────────────────────────────────────────────────────────┐
│ Stack Frame                                              │
├──────────┬───────────────────────────────────────────────┤
│ x        │ → int object: 42 (28 bytes)                   │
├──────────┼───────────────────────────────────────────────┤
│ y        │ → str object: "hello" (54 bytes)              │
├──────────┼───────────────────────────────────────────────┤
│ z        │ → list object: [1, 2, 3] (88 bytes)           │
│          │   ├─ [0] → int(1)                             │
│          │   ├─ [1] → int(2)                             │
│          │   └─ [2] → int(3)                             │
└──────────┴───────────────────────────────────────────────┘
```

### Recursive Call Stack

```python
def sum_list(nums: list[int], index: int = 0) -> int:
    if index >= len(nums):
        return 0
    return nums[index] + sum_list(nums, index + 1)

sum_list([1, 2, 3, 4, 5])
```

```
Call Stack (grows downward):
┌──────────────────────────────┐
│ sum_list([1,2,3,4,5], 4)    │  ← frame 5: returns 5
├──────────────────────────────┤
│ sum_list([1,2,3,4,5], 3)    │  ← frame 4: returns 4 + 5
├──────────────────────────────┤
│ sum_list([1,2,3,4,5], 2)    │  ← frame 3: returns 3 + 9
├──────────────────────────────┤
│ sum_list([1,2,3,4,5], 1)    │  ← frame 2: returns 2 + 12
├──────────────────────────────┤
│ sum_list([1,2,3,4,5], 0)    │  ← frame 1: returns 1 + 14
├──────────────────────────────┤
│ sum_list([1,2,3,4,5])       │  ← initial call
└──────────────────────────────┘

Each frame stores: return address, parameters, local variables
Space: O(n) where n = len(nums)
```

### Hash Map Memory

```python
d: dict[str, int] = {"apple": 1, "banana": 2, "cherry": 3}
```

```
Hash Table (simplified):
┌─────────────────────────────────────────────────────────┐
│ Bucket Array (typically power of 2)                     │
├─────────┬───────────────────────────────────────────────┤
│ Index 0 │ Empty                                         │
├─────────┼───────────────────────────────────────────────┤
│ Index 1 │ "apple" → 1                                   │
├─────────┼───────────────────────────────────────────────┤
│ Index 2 │ Empty                                         │
├─────────┼───────────────────────────────────────────────┤
│ Index 3 │ "banana" → 2                                  │
├─────────┼───────────────────────────────────────────────┤
│ Index 4 │ "cherry" → 3                                  │
├─────────┼───────────────────────────────────────────────┤
│ Index 5 │ Empty                                         │
├─────────┼───────────────────────────────────────────────┤
│ Index 6 │ Empty                                         │
├─────────┼───────────────────────────────────────────────┤
│ Index 7 │ Empty                                         │
└─────────┴───────────────────────────────────────────────┘

Load factor: 3/8 = 0.375 (typically resize at 0.66-0.75)
Space: O(n) but with overhead for empty buckets
```

---

## 8. Practice Exercises

### Exercise 1: Analyze Space Complexity

What is the space complexity of each function?

```python
def func_a(n: int) -> int:
    if n <= 0:
        return 0
    return n + func_a(n - 1)

# Space: O(n) - recursion stack depth

def func_b(nums: list[int]) -> int:
    seen: set[int] = set()
    for num in nums:
        seen.add(num)
    return len(seen)

# Space: O(n) - set stores up to n elements

def func_c(matrix: list[list[int]]) -> int:
    n = len(matrix)
    total = 0
    for i in range(n):
        for j in range(n):
            total += matrix[i][j]
    return total

# Space: O(1) - only using a few variables

def func_d(s: str) -> str:
    return ''.join(sorted(set(s)))

# Space: O(n) - set and sorted list
```

### Exercise 2: Convert to O(1) Space

```python
# Currently O(n) space
def remove_duplicates(nums: list[int]) -> list[int]:
    seen: set[int] = set()
    result: list[int] = []
    for num in nums:
        if num not in seen:
            seen.add(num)
            result.append(num)
    return result

# Convert to O(1) auxiliary space (modify in-place)
def remove_duplicates_inplace(nums: list[int]) -> int:
    if not nums:
        return 0
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[read - 1]:
            nums[write] = nums[read]
            write += 1
    return write
```

### Exercise 3: Stack Overflow Prevention

```python
# This will cause stack overflow for large n
def factorial_bad(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial_bad(n - 1)

# Convert to iterative for O(1) space
def factorial_good(n: int) -> int:
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

# Or use tail recursion (Python doesn't optimize, but conceptually)
def factorial_tail(n: int, acc: int = 1) -> int:
    if n <= 1:
        return acc
    return factorial_tail(n - 1, acc * n)
```

### Exercise 4: Space-Time Trade-offs

```python
# Approach A: O(n) time, O(n) space
def has_duplicates_set(nums: list[int]) -> bool:
    return len(nums) != len(set(nums))

# Approach B: O(n log n) time, O(1) space (if sorting in-place)
def has_duplicates_sort(nums: list[int]) -> bool:
    nums.sort()
    for i in range(1, len(nums)):
        if nums[i] == nums[i - 1]:
            return True
    return False

# Which is better? Depends on constraints.
# If memory is tight: Approach B
# If speed matters: Approach A
```

### Exercise 5: Analyze Recursive Space

```python
def power(base: int, exp: int) -> int:
    if exp == 0:
        return 1
    if exp % 2 == 0:
        half = power(base, exp // 2)
        return half * half
    return base * power(base, exp - 1)

# Space analysis:
# Maximum recursion depth: O(log n) (halving exp each time)
# Each frame: O(1) local variables
# Total space: O(log n)
```

### Exercise 6: Streaming Algorithm

```python
# Design an algorithm that uses O(1) space to process a stream
class RunningMedian:
    def __init__(self) -> None:
        self.nums: list[int] = []
    
    def add(self, num: int) -> None:
        self.nums.append(num)  # O(1) amortized
        self.nums.sort()       # O(n log n) each time - BAD!
    
    def get_median(self) -> float:
        n = len(self.nums)
        if n % 2 == 1:
            return float(self.nums[n // 2])
        return (self.nums[n // 2 - 1] + self.nums[n // 2]) / 2

# Better approach using heaps: O(log n) add, O(1) median, O(n) space
import heapq

class RunningMedianOptimized:
    def __init__(self) -> None:
        self.low: list[int] = []   # max heap (negated)
        self.high: list[int] = []  # min heap
    
    def add(self, num: int) -> None:
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))
    
    def get_median(self) -> float:
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2
```

---

## Quick Reference

```
┌─────────────────┬──────────────────────────────────────┐
│ Space           │ When You See It                      │
├─────────────────┼──────────────────────────────────────┤
│ O(1)            │ Fixed variables, in-place operations │
│ O(log n)        │ Binary search, balanced recursion    │
│ O(n)            │ Hash maps, arrays, linear recursion  │
│ O(n log n)      │ Merge sort (if not in-place)         │
│ O(n²)           │ Adjacency matrix, nested data        │
│ O(2ⁿ)           │ Recursion tree (without memoization) │
│ O(n!)           │ All permutations stored              │
└─────────────────┴──────────────────────────────────────┘
```

### Space Complexity Decision Tree

```
Is the algorithm iterative?
├── Yes → Count extra variables and data structures
└── No → Count recursion stack depth
    ├── Is it tail-recursive? → Could be O(1) with optimization
    ├── Does it halve input each time? → O(log n)
    └── Does it reduce by 1 each time? → O(n)
```

---

*Space complexity is often overlooked but critical in production systems. Always consider both time and space.*

**Next: [Big-O Notation](./Big-O-Notation.md) →**
