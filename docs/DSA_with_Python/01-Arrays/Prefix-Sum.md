# Prefix Sum

> Master the prefix sum technique for efficient range queries and subarray sum problems.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./Sliding-Window.md) | [Next](./Two-Pointers.md)

---

## Table of Contents

1. [What is Prefix Sum](#what-is-prefix-sum)
2. [Why It's Useful](#why-its-useful)
3. [Building Prefix Sum Array](#building-prefix-sum-array)
4. [Range Sum Queries](#range-sum-queries)
5. [2D Prefix Sum](#2d-prefix-sum)
6. [Common Problems](#common-problems)
7. [Time Complexity](#time-complexity)
8. [Practice Exercises](#practice-exercises)

---

## What is Prefix Sum

A prefix sum array stores cumulative sums. Each element at index i contains the sum of all elements from index 0 to i.

### Visual Representation

```
Original Array:  [2, 4, 6, 8, 10]
                  
Prefix Sum:      [2, 6, 12, 20, 30]

prefix[0] = 2
prefix[1] = 2 + 4 = 6
prefix[2] = 2 + 4 + 6 = 12
prefix[3] = 2 + 4 + 6 + 8 = 20
prefix[4] = 2 + 4 + 6 + 8 + 10 = 30
```

### Formula

```
prefix[i] = arr[0] + arr[1] + ... + arr[i]
prefix[i] = prefix[i-1] + arr[i]  (for i > 0)
prefix[0] = arr[0]
```

---

## Why It's Useful

### Without Prefix Sum

```python
# Range sum query: sum of elements from index i to j
# Each query takes O(n) time
def range_sum(arr: list[int], i: int, j: int) -> int:
    total = 0
    for k in range(i, j + 1):
        total += arr[k]
    return total

# Q queries on array of size n → O(Q × n) total
```

### With Prefix Sum

```python
# Build prefix sum once: O(n)
# Each query takes O(1) time
def build_prefix(arr: list[int]) -> list[int]:
    prefix = [0] * len(arr)
    prefix[0] = arr[0]
    for i in range(1, len(arr)):
        prefix[i] = prefix[i - 1] + arr[i]
    return prefix

def range_sum_prefix(prefix: list[int], i: int, j: int) -> int:
    if i == 0:
        return prefix[j]
    return prefix[j] - prefix[i - 1]

# Q queries on array of size n → O(n + Q) total
```

---

## Building Prefix Sum Array

### Basic Implementation

```python
def build_prefix_sum(arr: list[int]) -> list[int]:
    """Build prefix sum array."""
    n = len(arr)
    prefix = [0] * n
    prefix[0] = arr[0]
    
    for i in range(1, n):
        prefix[i] = prefix[i - 1] + arr[i]
    
    return prefix

# Example
arr = [2, 4, 6, 8, 10]
prefix = build_prefix_sum(arr)
print(prefix)  # [2, 6, 12, 20, 30]
```

### Handling Negative Indices

```python
def build_prefix_sum_generic(arr: list[int]) -> list[int]:
    """Build prefix sum with dummy element at start for easier calculations."""
    n = len(arr)
    prefix = [0] * (n + 1)
    
    for i in range(n):
        prefix[i + 1] = prefix[i] + arr[i]
    
    return prefix

# Example
arr = [2, 4, 6, 8, 10]
prefix = build_prefix_sum_generic(arr)
print(prefix)  # [0, 2, 6, 12, 20, 30]

# Range sum from i to j (inclusive):
# sum = prefix[j + 1] - prefix[i]
```

---

## Range Sum Queries

### Basic Range Sum

```python
class PrefixSum:
    """Prefix sum for efficient range queries."""
    
    def __init__(self, arr: list[int]) -> None:
        self.n = len(arr)
        self.prefix = [0] * (self.n + 1)
        for i in range(self.n):
            self.prefix[i + 1] = self.prefix[i] + arr[i]
    
    def range_sum(self, left: int, right: int) -> int:
        """Return sum of elements from index left to right (inclusive)."""
        if left < 0 or right >= self.n or left > right:
            raise ValueError("Invalid range")
        return self.prefix[right + 1] - self.prefix[left]
    
    def total_sum(self) -> int:
        """Return sum of all elements."""
        return self.prefix[self.n]

# Example
arr = [2, 4, 6, 8, 10]
ps = PrefixSum(arr)
print(ps.range_sum(1, 3))  # 4 + 6 + 8 = 18
print(ps.range_sum(0, 4))  # 2 + 4 + 6 + 8 + 10 = 30
print(ps.total_sum())       # 30
```

### Multiple Range Queries

```python
def multiple_range_queries(arr: list[int], queries: list[tuple[int, int]]) -> list[int]:
    """Answer multiple range sum queries efficiently."""
    # Build prefix sum
    prefix = [0] * (len(arr) + 1)
    for i in range(len(arr)):
        prefix[i + 1] = prefix[i] + arr[i]
    
    # Answer queries
    results: list[int] = []
    for left, right in queries:
        results.append(prefix[right + 1] - prefix[left])
    
    return results

# Example
arr = [1, 2, 3, 4, 5]
queries = [(0, 2), (1, 3), (2, 4)]
print(multiple_range_queries(arr, queries))  # [6, 9, 12]
```

---

## 2D Prefix Sum

Extend prefix sum to 2D matrices for efficient submatrix sum queries.

### Building 2D Prefix Sum

```python
def build_2d_prefix_sum(matrix: list[list[int]]) -> list[list[int]]:
    """Build 2D prefix sum matrix."""
    if not matrix or not matrix[0]:
        return []
    
    rows, cols = len(matrix), len(matrix[0])
    prefix = [[0] * (cols + 1) for _ in range(rows + 1)]
    
    for i in range(rows):
        for j in range(cols):
            prefix[i + 1][j + 1] = (
                matrix[i][j]
                + prefix[i][j + 1]
                + prefix[i + 1][j]
                - prefix[i][j]
            )
    
    return prefix

# Example
matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]
prefix = build_2d_prefix_sum(matrix)
# prefix[1][1] = 1
# prefix[2][2] = 1+2+4+5 = 12
# prefix[3][3] = 1+2+3+4+5+6+7+8+9 = 45
```

### 2D Range Sum Query

```python
class PrefixSum2D:
    """2D prefix sum for efficient submatrix sum queries."""
    
    def __init__(self, matrix: list[list[int]]) -> None:
        if not matrix or not matrix[0]:
            self.prefix = []
            return
        
        self.rows = len(matrix)
        self.cols = len(matrix[0])
        self.prefix = [[0] * (self.cols + 1) for _ in range(self.rows + 1)]
        
        for i in range(self.rows):
            for j in range(self.cols):
                self.prefix[i + 1][j + 1] = (
                    matrix[i][j]
                    + self.prefix[i][j + 1]
                    + self.prefix[i + 1][j]
                    - self.prefix[i][j]
                )
    
    def range_sum(self, row1: int, col1: int, row2: int, col2: int) -> int:
        """Return sum of submatrix from (row1, col1) to (row2, col2)."""
        return (
            self.prefix[row2 + 1][col2 + 1]
            - self.prefix[row1][col2 + 1]
            - self.prefix[row2 + 1][col1]
            + self.prefix[row1][col1]
        )

# Example
matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]
ps2d = PrefixSum2D(matrix)
print(ps2d.range_sum(0, 0, 1, 1))  # 1+2+4+5 = 12
print(ps2d.range_sum(1, 1, 2, 2))  # 5+6+8+9 = 28
```

---

## Common Problems

### 1. Range Sum Query - Immutable

```python
class NumArray:
    """LeetCode 303: Range Sum Query - Immutable"""
    
    def __init__(self, nums: list[int]) -> None:
        self.prefix = [0] * (len(nums) + 1)
        for i in range(len(nums)):
            self.prefix[i + 1] = self.prefix[i] + nums[i]
    
    def sumRange(self, left: int, right: int) -> int:
        return self.prefix[right + 1] - self.prefix[left]

# Example
nums = [-2, 0, 3, -5, 2, -1]
na = NumArray(nums)
print(na.sumRange(0, 2))  # 1
print(na.sumRange(2, 5))  # -1
```

### 2. Subarray Sum Equals K

```python
def subarray_sum_equals_k(arr: list[int], k: int) -> int:
    """Count subarrays with sum equal to k."""
    count = 0
    prefix_sum = 0
    prefix_count: dict[int, int] = {0: 1}
    
    for num in arr:
        prefix_sum += num
        
        # Check if (prefix_sum - k) exists
        if prefix_sum - k in prefix_count:
            count += prefix_count[prefix_sum - k]
        
        # Update prefix count
        prefix_count[prefix_sum] = prefix_count.get(prefix_sum, 0) + 1
    
    return count

# Example
arr = [1, 1, 1]
print(subarray_sum_equals_k(arr, 2))  # 2

arr = [1, 2, 3]
print(subarray_sum_equals_k(arr, 3))  # 2 ([1,2] and [3])
```

### 3. Contiguous Array (Equal 0s and 1s)

```python
def findMaxLength(arr: list[int]) -> int:
    """Find maximum length contiguous array with equal 0s and 1s."""
    # Replace 0 with -1
    prefix_sum = 0
    max_length = 0
    prefix_index: dict[int, int] = {0: -1}
    
    for i, num in enumerate(arr):
        prefix_sum += 1 if num == 1 else -1
        
        if prefix_sum in prefix_index:
            max_length = max(max_length, i - prefix_index[prefix_sum])
        else:
            prefix_index[prefix_sum] = i
    
    return max_length

# Example
arr = [0, 1]
print(findMaxLength(arr))  # 2

arr = [0, 1, 0]
print(findMaxLength(arr))  # 2
```

### 4. Find Pivot Index

```python
def pivot_index(nums: list[int]) -> int:
    """Find leftmost index where sum of left equals sum of right."""
    total_sum = sum(nums)
    left_sum = 0
    
    for i in range(len(nums)):
        right_sum = total_sum - left_sum - nums[i]
        
        if left_sum == right_sum:
            return i
        
        left_sum += nums[i]
    
    return -1

# Example
nums = [1, 7, 3, 6, 5, 6]
print(pivot_index(nums))  # 3 (left: 1+7+3=11, right: 5+6=11)
```

### 5. Product of Array Except Self

```python
def product_except_self(nums: list[int]) -> list[int]:
    """Find product of all elements except self without division."""
    n = len(nums)
    result = [1] * n
    
    # Left pass: result[i] = product of all elements to the left
    left_product = 1
    for i in range(n):
        result[i] = left_product
        left_product *= nums[i]
    
    # Right pass: multiply by product of all elements to the right
    right_product = 1
    for i in range(n - 1, -1, -1):
        result[i] *= right_product
        right_product *= nums[i]
    
    return result

# Example
nums = [1, 2, 3, 4]
print(product_except_self(nums))  # [24, 12, 8, 6]
```

---

## Time Complexity

| Operation | Time | Space |
|-----------|------|-------|
| Build 1D Prefix Sum | O(n) | O(n) |
| 1D Range Query | O(1) | - |
| Build 2D Prefix Sum | O(m×n) | O(m×n) |
| 2D Range Query | O(1) | - |

---

## Practice Exercises

### Easy

1. Find running sum of 1d array
2. Find left and right sum differences
3. Calculate money in leetcode bank

### Medium

4. Subarray sums divisible by k
5. Maximum size rectangle binary sub-matrix with all 1s
6. Range sum query 2D - mutable

### Hard

7. Count of range sum
8. Maximum sum of 3 non-overlapping subarrays
9. Card rotation torque

### Solutions

```python
# Exercise 1: Running Sum
def running_sum(nums: list[int]) -> list[int]:
    result = [0] * len(nums)
    result[0] = nums[0]
    for i in range(1, len(nums)):
        result[i] = result[i - 1] + nums[i]
    return result

# Exercise 2: Left and Right Sum Differences
def difference(nums: list[int]) -> list[int]:
    n = len(nums)
    left_sum = [0] * n
    right_sum = [0] * n
    
    left_sum[0] = nums[0]
    for i in range(1, n):
        left_sum[i] = left_sum[i - 1] + nums[i]
    
    right_sum[n - 1] = nums[n - 1]
    for i in range(n - 2, -1, -1):
        right_sum[i] = right_sum[i + 1] + nums[i]
    
    return [abs(left_sum[i] - right_sum[i]) for i in range(n)]

# Exercise 3: Money in Leetcode Bank
def total_money(n: int) -> int:
    total = 0
    for week in range(n // 7):
        total += 7 * week + 28  # Sum of week: 0+1+2+3+4+5+6 = 21, plus 7*week
    
    for day in range(n % 7):
        total += (n // 7) + day + 1
    
    return total

# Exercise 4: Subarray Sums Divisible by K
def subarrays_div_by_k(arr: list[int], k: int) -> int:
    prefix_sum = 0
    count = 0
    remainder_count = {0: 1}
    
    for num in arr:
        prefix_sum += num
        remainder = prefix_sum % k
        
        if remainder < 0:
            remainder += k
        
        if remainder in remainder_count:
            count += remainder_count[remainder]
        
        remainder_count[remainder] = remainder_count.get(remainder, 0) + 1
    
    return count
```

---

*Next: [Two-Pointers.md](./Two-Pointers.md) - Two Pointers Technique*
