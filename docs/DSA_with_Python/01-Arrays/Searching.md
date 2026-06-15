# Array Searching

> Master linear search, binary search, and advanced search variations for arrays.

**Phase:** 2 - Linear Structures | **Time:** 2h

[Back to Index](../README.md) | [Previous](./Traversal.md) | [Next](./Sliding-Window.md)

---

## Table of Contents

1. [Linear Search](#linear-search)
2. [Binary Search (Iterative)](#binary-search-iterative)
3. [Binary Search (Recursive)](#binary-search-recursive)
4. [Binary Search Variations](#binary-search-variations)
5. [Search in 2D Array](#search-in-2d-array)
6. [Time Complexity Analysis](#time-complexity-analysis)
7. [Practice Exercises](#practice-exercises)

---

## Linear Search

Search each element one by one. Works on any array (sorted or unsorted).

### Pattern

```
Array: [4, 2, 7, 1, 9, 3]
Target: 9

Step 1: [4, 2, 7, 1, 9, 3] → 4 ≠ 9
Step 2: [4, 2, 7, 1, 9, 3] → 2 ≠ 9
Step 3: [4, 2, 7, 1, 9, 3] → 7 ≠ 9
Step 4: [4, 2, 7, 1, 9, 3] → 1 ≠ 9
Step 5: [4, 2, 7, 1, 9, 3] → 9 = 9 ✓ Found at index 4
```

### Implementation

```python
def linear_search(arr: list[int], target: int) -> int:
    """Search for target in array. Returns index or -1 if not found."""
    for i in range(len(arr)):
        if arr[i] == target:
            return i
    return -1

# Example
arr = [4, 2, 7, 1, 9, 3]
print(linear_search(arr, 9))  # 4
print(linear_search(arr, 5))  # -1
```

### Optimized Linear Search

```python
def linear_search_optimized(arr: list[int], target: int) -> int:
    """Linear search with early termination."""
    n = len(arr)
    for i in range(n):
        if arr[i] == target:
            return i
        if arr[i] > target and is_sorted(arr):
            return -1  # Early termination for sorted arrays
    return -1

def is_sorted(arr: list[int]) -> bool:
    """Check if array is sorted."""
    for i in range(len(arr) - 1):
        if arr[i] > arr[i + 1]:
            return False
    return True
```

### Find All Occurrences

```python
def find_all_occurrences(arr: list[int], target: int) -> list[int]:
    """Find all indices where target appears."""
    indices: list[int] = []
    for i in range(len(arr)):
        if arr[i] == target:
            indices.append(i)
    return indices

# Example
arr = [1, 3, 5, 3, 7, 3, 9]
print(find_all_occurrences(arr, 3))  # [1, 3, 5]
```

### Find Minimum and Maximum

```python
def find_min_max(arr: list[int]) -> tuple[int, int]:
    """Find minimum and maximum using linear search."""
    if not arr:
        raise ValueError("Empty array")
    
    min_val = max_val = arr[0]
    for num in arr[1:]:
        if num < min_val:
            min_val = num
        if num > max_val:
            max_val = num
    
    return min_val, max_val

# Example
arr = [3, 1, 4, 1, 5, 9, 2, 6]
min_val, max_val = find_min_max(arr)
print(f"Min: {min_val}, Max: {max_val}")  # Min: 1, Max: 9
```

---

## Binary Search (Iterative)

Efficient search on **sorted arrays** by repeatedly dividing the search space in half.

### Pattern

```
Sorted Array: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
Target: 23

Step 1: low=0, high=9, mid=4
        [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
                         ↑
                        mid (16 < 23, search right)

Step 2: low=5, high=9, mid=7
        [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
                                    ↑
                                   mid (56 > 23, search left)

Step 3: low=5, high=6, mid=5
        [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
                              ↑
                             mid (23 = 23 ✓ Found!)
```

### Implementation

```python
def binary_search_iterative(arr: list[int], target: int) -> int:
    """Binary search using iteration. Array must be sorted."""
    low, high = 0, len(arr) - 1
    
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    
    return -1

# Example
arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
print(binary_search_iterative(arr, 23))  # 5
print(binary_search_iterative(arr, 50))  # -1
```

### Why Mid = (low + high) // 2

```python
# Safe way to calculate mid (avoids overflow in other languages)
mid = low + (high - low) // 2

# Equivalent to:
mid = (low + high) // 2

# Example
low, high = 0, 9
mid = low + (high - low) // 2  # 0 + (9 - 0) // 2 = 4
```

---

## Binary Search (Recursive)

Same logic as iterative, but using recursion.

### Implementation

```python
def binary_search_recursive(arr: list[int], target: int, low: int = 0, high: int = -1) -> int:
    """Binary search using recursion."""
    if high == -1:
        high = len(arr) - 1
    
    # Base case
    if low > high:
        return -1
    
    mid = (low + high) // 2
    
    if arr[mid] == target:
        return mid
    elif arr[mid] < target:
        return binary_search_recursive(arr, target, mid + 1, high)
    else:
        return binary_search_recursive(arr, target, low, mid - 1)

# Example
arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
print(binary_search_recursive(arr, 23))  # 5
```

### Comparison: Iterative vs Recursive

```python
"""
Iterative:
- Uses constant space O(1)
- No function call overhead
- Generally preferred

Recursive:
- Uses O(log n) space for call stack
- More elegant code
- May cause stack overflow for very large arrays
"""
```

---

## Binary Search Variations

### 1. First Occurrence

```python
def find_first_occurrence(arr: list[int], target: int) -> int:
    """Find the first occurrence of target in sorted array."""
    low, high = 0, len(arr) - 1
    result = -1
    
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            result = mid
            high = mid - 1  # Continue searching left
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    
    return result

# Example
arr = [1, 2, 2, 2, 3, 4, 5]
print(find_first_occurrence(arr, 2))  # 1
```

### 2. Last Occurrence

```python
def find_last_occurrence(arr: list[int], target: int) -> int:
    """Find the last occurrence of target in sorted array."""
    low, high = 0, len(arr) - 1
    result = -1
    
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            result = mid
            low = mid + 1  # Continue searching right
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    
    return result

# Example
arr = [1, 2, 2, 2, 3, 4, 5]
print(find_last_occurrence(arr, 2))  # 3
```

### 3. Count Occurrences

```python
def count_occurrences(arr: list[int], target: int) -> int:
    """Count occurrences of target in sorted array."""
    first = find_first_occurrence(arr, target)
    if first == -1:
        return 0
    last = find_last_occurrence(arr, target)
    return last - first + 1

# Example
arr = [1, 2, 2, 2, 3, 4, 5]
print(count_occurrences(arr, 2))  # 3
```

### 4. Ceiling

```python
def find_ceiling(arr: list[int], target: int) -> int:
    """Find smallest element >= target."""
    low, high = 0, len(arr) - 1
    result = -1
    
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] >= target:
            result = arr[mid]
            high = mid - 1
        else:
            low = mid + 1
    
    return result

# Example
arr = [2, 5, 8, 12, 16, 23]
print(find_ceiling(arr, 10))  # 12
print(find_ceiling(arr, 23))  # 23
```

### 5. Floor

```python
def find_floor(arr: list[int], target: int) -> int:
    """Find largest element <= target."""
    low, high = 0, len(arr) - 1
    result = -1
    
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] <= target:
            result = arr[mid]
            low = mid + 1
        else:
            high = mid - 1
    
    return result

# Example
arr = [2, 5, 8, 12, 16, 23]
print(find_floor(arr, 10))  # 8
print(find_floor(arr, 2))   # 2
```

### 6. Search Insert Position

```python
def search_insert_position(arr: list[int], target: int) -> int:
    """Find index where target should be inserted."""
    low, high = 0, len(arr) - 1
    
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    
    return low

# Example
arr = [1, 3, 5, 7]
print(search_insert_position(arr, 4))  # 2 (insert between 3 and 5)
print(search_insert_position(arr, 6))  # 3 (insert between 5 and 7)
```

---

## Search in 2D Array

### Row-wise Sorted Matrix

```python
def search_matrix_row_wise(matrix: list[list[int]], target: int) -> bool:
    """Search in matrix where each row is sorted."""
    if not matrix or not matrix[0]:
        return False
    
    rows, cols = len(matrix), len(matrix[0])
    
    for row in range(rows):
        if matrix[row][0] <= target <= matrix[row][cols - 1]:
            # Binary search in this row
            low, high = 0, cols - 1
            while low <= high:
                mid = (low + high) // 2
                if matrix[row][mid] == target:
                    return True
                elif matrix[row][mid] < target:
                    low = mid + 1
                else:
                    high = mid - 1
    
    return False

# Example
matrix = [
    [1,  3,  5,  7],
    [10, 11, 16, 20],
    [23, 30, 34, 60]
]
print(search_matrix_row_wise(matrix, 16))  # True
```

### Fully Sorted Matrix

```python
def search_matrix_fully_sorted(matrix: list[list[int]], target: int) -> bool:
    """Search in matrix where first element of each row > last of previous."""
    if not matrix or not matrix[0]:
        return False
    
    rows, cols = len(matrix), len(matrix[0])
    low, high = 0, rows * cols - 1
    
    while low <= high:
        mid = (low + high) // 2
        mid_value = matrix[mid // cols][mid % cols]
        
        if mid_value == target:
            return True
        elif mid_value < target:
            low = mid + 1
        else:
            high = mid - 1
    
    return False

# Example
matrix = [
    [1,  3,  5,  7],
    [10, 11, 16, 20],
    [23, 30, 34, 60]
]
print(search_matrix_fully_sorted(matrix, 11))  # True
```

### Find Element Position

```python
def find_element_position(matrix: list[list[int]], target: int) -> tuple[int, int] | None:
    """Find row and column of target element."""
    if not matrix or not matrix[0]:
        return None
    
    rows, cols = len(matrix), len(matrix[0])
    
    # Start from top-right corner
    row, col = 0, cols - 1
    
    while row < rows and col >= 0:
        if matrix[row][col] == target:
            return (row, col)
        elif matrix[row][col] > target:
            col -= 1
        else:
            row += 1
    
    return None

# Example
matrix = [
    [1,  4,  7,  11],
    [2,  5,  8,  12],
    [3,  6,  9,  16],
    [10, 13, 14, 17]
]
print(find_element_position(matrix, 9))  # (2, 2)
```

---

## Time Complexity Analysis

| Algorithm | Time (Best) | Time (Average) | Time (Worst) | Space |
|-----------|-------------|----------------|--------------|-------|
| Linear Search | O(1) | O(n) | O(n) | O(1) |
| Binary Search | O(1) | O(log n) | O(log n) | O(1)* |
| Binary Search (Recursive) | O(1) | O(log n) | O(log n) | O(log n) |

*Iterative binary search uses O(1) space.

### Why Binary Search is O(log n)

```
Array size: n
Each step divides search space in half:

Step 1: n elements
Step 2: n/2 elements
Step 3: n/4 elements
...
Step k: n/2^k elements

When n/2^k = 1:
k = log₂(n)

So binary search takes O(log n) steps.
```

---

## Practice Exercises

### Easy

1. Find element in rotated sorted array
2. Find square root using binary search
3. Check if array is a palindrome

### Medium

4. Find first and last position of element
5. Search in rotated sorted array II
6. Find peak element

### Hard

7. Median of two sorted arrays
8. Search in 2D matrix II
9. Find minimum in rotated sorted array

### Solutions

```python
# Exercise 1: Search in Rotated Sorted Array
def search_rotated(arr: list[int], target: int) -> int:
    low, high = 0, len(arr) - 1
    
    while low <= high:
        mid = (low + high) // 2
        
        if arr[mid] == target:
            return mid
        
        # Left half is sorted
        if arr[low] <= arr[mid]:
            if arr[low] <= target < arr[mid]:
                high = mid - 1
            else:
                low = mid + 1
        # Right half is sorted
        else:
            if arr[mid] < target <= arr[high]:
                low = mid + 1
            else:
                high = mid - 1
    
    return -1

# Exercise 2: Square Root
def square_root(n: int) -> int:
    if n < 2:
        return n
    
    low, high = 1, n // 2
    
    while low <= high:
        mid = (low + high) // 2
        square = mid * mid
        
        if square == n:
            return mid
        elif square < n:
            low = mid + 1
        else:
            high = mid - 1
    
    return high

# Exercise 3: Check Palindrome
def is_palindrome(arr: list[int]) -> bool:
    left, right = 0, len(arr) - 1
    
    while left < right:
        if arr[left] != arr[right]:
            return False
        left += 1
        right -= 1
    
    return True

# Exercise 4: First and Last Position
def first_last_position(arr: list[int], target: int) -> list[int]:
    def find_first():
        low, high = 0, len(arr) - 1
        result = -1
        while low <= high:
            mid = (low + high) // 2
            if arr[mid] == target:
                result = mid
                high = mid - 1
            elif arr[mid] < target:
                low = mid + 1
            else:
                high = mid - 1
        return result
    
    def find_last():
        low, high = 0, len(arr) - 1
        result = -1
        while low <= high:
            mid = (low + high) // 2
            if arr[mid] == target:
                result = mid
                low = mid + 1
            elif arr[mid] < target:
                low = mid + 1
            else:
                high = mid - 1
        return result
    
    return [find_first(), find_last()]

# Exercise 5: Find Peak Element
def find_peak_element(arr: list[int]) -> int:
    low, high = 0, len(arr) - 1
    
    while low < high:
        mid = (low + high) // 2
        
        if arr[mid] < arr[mid + 1]:
            low = mid + 1
        else:
            high = mid
    
    return low
```

---

*Next: [Sliding-Window.md](./Sliding-Window.md) - Sliding Window Technique*
