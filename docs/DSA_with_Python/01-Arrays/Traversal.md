# Array Traversal

> Master different array traversal patterns including linear, reverse, skip, diagonal, and spiral traversals.

**Phase:** 2 - Linear Structures | **Time:** 2h

[Back to Index](../README.md) | [Previous](./Basics.md) | [Next](./Searching.md)

---

## Table of Contents

1. [Linear Traversal](#linear-traversal)
2. [Reverse Traversal](#reverse-traversal)
3. [Skip Traversal](#skip-traversal)
4. [Diagonal Traversal (2D)](#diagonal-traversal-2d)
5. [Spiral Traversal](#spiral-traversal)
6. [Zigzag Traversal](#zigzag-traversal)
7. [Time and Space Complexity](#time-and-space-complexity)
8. [Practice Exercises](#practice-exercises)

---

## Linear Traversal

The most basic traversal - visit each element from first to last.

### Pattern

```
Array: [10, 20, 30, 40, 50]

Traversal: → → → → →
           10  20  30  40  50

Index:     0   1   2   3   4
```

### Implementation

```python
def linear_traverse(arr: list[int]) -> list[int]:
    """Traverse array from beginning to end."""
    result: list[int] = []
    for i in range(len(arr)):
        result.append(arr[i])
    return result

# Or more Pythonic
def linear_traverse_pythonic(arr: list[int]) -> list[int]:
    """Traverse using for-each loop."""
    return [x for x in arr]

# Example
arr = [10, 20, 30, 40, 50]
print(linear_traverse(arr))  # [10, 20, 30, 40, 50]
```

### Use Cases

```python
# Find sum
def array_sum(arr: list[int]) -> int:
    total = 0
    for num in arr:
        total += num
    return total

# Find maximum
def find_maximum(arr: list[int]) -> int:
    if not arr:
        raise ValueError("Empty array")
    max_val = arr[0]
    for num in arr[1:]:
        if num > max_val:
            max_val = num
    return max_val

# Count occurrences
def count_occurrences(arr: list[int], target: int) -> int:
    count = 0
    for num in arr:
        if num == target:
            count += 1
    return count
```

---

## Reverse Traversal

Visit elements from last to first.

### Pattern

```
Array: [10, 20, 30, 40, 50]

Traversal: ← ← ← ← ←
           50  40  30  20  10

Index:     4   3   2   1   0
```

### Implementation

```python
def reverse_traverse(arr: list[int]) -> list[int]:
    """Traverse array from end to beginning."""
    result: list[int] = []
    for i in range(len(arr) - 1, -1, -1):
        result.append(arr[i])
    return result

# Pythonic approach
def reverse_traverse_pythonic(arr: list[int]) -> list[int]:
    """Traverse using reversed()."""
    return [x for x in reversed(arr)]

# Example
arr = [10, 20, 30, 40, 50]
print(reverse_traverse(arr))  # [50, 40, 30, 20, 10]
```

### Use Cases

```python
# Print array in reverse
def print_reverse(arr: list[int]) -> None:
    for i in range(len(arr) - 1, -1, -1):
        print(arr[i], end=" ")
    print()

# Check if palindrome
def is_palindrome(arr: list[int]) -> bool:
    left, right = 0, len(arr) - 1
    while left < right:
        if arr[left] != arr[right]:
            return False
        left += 1
        right -= 1
    return True

# Find last occurrence
def find_last_occurrence(arr: list[int], target: int) -> int:
    for i in range(len(arr) - 1, -1, -1):
        if arr[i] == target:
            return i
    return -1
```

---

## Skip Traversal

Traverse with a step size greater than 1.

### Pattern

```
Array: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

Step 2: →   →   →   →   →
        0   2   4   6   8

Step 3: →     →     →
        0     3     6
```

### Implementation

```python
def skip_traverse(arr: list[int], step: int = 2) -> list[int]:
    """Traverse array with given step size."""
    if step <= 0:
        raise ValueError("Step must be positive")
    result: list[int] = []
    for i in range(0, len(arr), step):
        result.append(arr[i])
    return result

# Example
arr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
print(skip_traverse(arr, 2))  # [0, 2, 4, 6, 8]
print(skip_traverse(arr, 3))  # [0, 3, 6, 9]
```

### Use Cases

```python
# Process every nth element
def process_every_nth(arr: list[int], n: int) -> list[int]:
    """Process every nth element."""
    return [arr[i] * 2 for i in range(0, len(arr), n)]

# Interleave two halves
def interleave_halves(arr: list[int]) -> list[int]:
    """Interleave first and second half."""
    n = len(arr)
    mid = n // 2
    result: list[int] = []
    for i in range(mid):
        result.append(arr[i])
        result.append(arr[mid + i])
    return result

# Example: [1, 2, 3, 4, 5, 6] -> [1, 4, 2, 5, 3, 6]
```

---

## Diagonal Traversal (2D)

Traverse a matrix diagonally.

### Pattern

```
Matrix:
┌───┬───┬───┐
│ 1 │ 2 │ 3 │
├───┼───┼───┤
│ 4 │ 5 │ 6 │
├───┼───┼───┤
│ 7 │ 8 │ 9 │
└───┴───┴───┘

Diagonal 1: 1
Diagonal 2: 2, 4
Diagonal 3: 3, 5, 7
Diagonal 4: 6, 8
Diagonal 5: 9
```

### Implementation

```python
def diagonal_traverse(matrix: list[list[int]]) -> list[int]:
    """Traverse matrix in diagonal order (top-right to bottom-left)."""
    if not matrix or not matrix[0]:
        return []
    
    rows, cols = len(matrix), len(matrix[0])
    result: list[int] = []
    
    for diagonal in range(rows + cols - 1):
        if diagonal % 2 == 0:
            # Go up-right
            row = min(diagonal, rows - 1)
            col = diagonal - row
            while row >= 0 and col < cols:
                result.append(matrix[row][col])
                row -= 1
                col += 1
        else:
            # Go down-left
            col = min(diagonal, cols - 1)
            row = diagonal - col
            while row < rows and col >= 0:
                result.append(matrix[row][col])
                row += 1
                col -= 1
    
    return result

# Example
matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]
print(diagonal_traverse(matrix))  # [1, 2, 4, 7, 5, 3, 6, 8, 9]
```

### Anti-Diagonal Traversal

```python
def anti_diagonal_traverse(matrix: list[list[int]]) -> list[int]:
    """Traverse matrix in anti-diagonal order (top-left to bottom-right)."""
    if not matrix or not matrix[0]:
        return []
    
    rows, cols = len(matrix), len(matrix[0])
    result: list[int] = []
    
    for diagonal in range(rows + cols - 1):
        if diagonal % 2 == 0:
            # Go down-left
            row = 0
            col = diagonal
            while row < rows and col >= 0:
                if col < cols:
                    result.append(matrix[row][col])
                row += 1
                col -= 1
        else:
            # Go up-right
            col = 0
            row = diagonal
            while col < cols and row >= 0:
                if row < rows:
                    result.append(matrix[row][col])
                col += 1
                row -= 1
    
    return result
```

---

## Spiral Traversal

Traverse matrix in a spiral pattern (clockwise).

### Pattern

```
Matrix:
┌───┬───┬───┬───┐
│ 1 │ 2 │ 3 │ 4 │
├───┼───┼───┼───┤
│ 5 │ 6 │ 7 │ 8 │
├───┼───┼───┼───┤
│ 9 │10 │11 │12 │
├───┼───┼───┼───┤
│13 │14 │15 │16 │
└───┴───┴───┴───┘

Spiral Order: 1 → 2 → 3 → 4 → 8 → 12 → 16 → 15 → 14 → 13 → 9 → 5 → 6 → 7 → 11 → 10

Path:  1  2  3  4
                      8
                      12
       13 14 15 16
       9
       5
       6  7  11
                10
```

### Implementation

```python
def spiral_traverse(matrix: list[list[int]]) -> list[int]:
    """Traverse matrix in clockwise spiral order."""
    if not matrix or not matrix[0]:
        return []
    
    result: list[int] = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    
    while top <= bottom and left <= right:
        # Traverse right
        for col in range(left, right + 1):
            result.append(matrix[top][col])
        top += 1
        
        # Traverse down
        for row in range(top, bottom + 1):
            result.append(matrix[row][right])
        right -= 1
        
        # Traverse left
        if top <= bottom:
            for col in range(right, left - 1, -1):
                result.append(matrix[bottom][col])
            bottom -= 1
        
        # Traverse up
        if left <= right:
            for row in range(bottom, top - 1, -1):
                result.append(matrix[row][left])
            left += 1
    
    return result

# Example
matrix = [
    [1,  2,  3,  4],
    [5,  6,  7,  8],
    [9,  10, 11, 12],
    [13, 14, 15, 16]
]
print(spiral_traverse(matrix))
# [1, 2, 3, 4, 8, 12, 16, 15, 14, 13, 9, 5, 6, 7, 11, 10]
```

### Counter-Clockwise Spiral

```python
def spiral_traverse_ccw(matrix: list[list[int]]) -> list[int]:
    """Traverse matrix in counter-clockwise spiral order."""
    if not matrix or not matrix[0]:
        return []
    
    result: list[int] = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    
    while top <= bottom and left <= right:
        # Traverse down
        for row in range(top, bottom + 1):
            result.append(matrix[row][left])
        left += 1
        
        # Traverse right
        for col in range(left, right + 1):
            result.append(matrix[bottom][col])
        bottom -= 1
        
        # Traverse up
        if left <= right:
            for row in range(bottom, top - 1, -1):
                result.append(matrix[row][right])
            right -= 1
        
        # Traverse left
        if top <= bottom:
            for col in range(right, left - 1, -1):
                result.append(matrix[top][col])
            top += 1
    
    return result
```

---

## Zigzag Traversal

Traverse matrix in a zigzag pattern.

### Pattern

```
Matrix:
┌───┬───┬───┐
│ 1 │ 2 │ 3 │
├───┼───┼───┤
│ 4 │ 5 │ 6 │
├───┼───┼───┤
│ 7 │ 8 │ 9 │
└───┴───┴───┘

Zigzag: 1 → 2 → 3 → 6 → 5 → 4 → 7 → 8 → 9

Path:  1  2  3
            ↙
       6  5  4
       →
       7  8  9
```

### Implementation

```python
def zigzag_traverse(matrix: list[list[int]]) -> list[int]:
    """Traverse matrix in zigzag order."""
    if not matrix or not matrix[0]:
        return []
    
    rows, cols = len(matrix), len(matrix[0])
    result: list[int] = []
    
    for i in range(rows):
        if i % 2 == 0:
            # Left to right
            for j in range(cols):
                result.append(matrix[i][j])
        else:
            # Right to left
            for j in range(cols - 1, -1, -1):
                result.append(matrix[i][j])
    
    return result

# Example
matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]
print(zigzag_traverse(matrix))  # [1, 2, 3, 6, 5, 4, 7, 8, 9]
```

---

## Time and Space Complexity

| Traversal Type | Time | Space | Notes |
|----------------|------|-------|-------|
| Linear | O(n) | O(1) | Visit each element once |
| Reverse | O(n) | O(1) | Visit each element once |
| Skip | O(n/k) | O(1) | k = step size |
| Diagonal (2D) | O(m×n) | O(1) | m = rows, n = cols |
| Spiral (2D) | O(m×n) | O(1) | m = rows, n = cols |
| Zigzag (2D) | O(m×n) | O(1) | m = rows, n = cols |

---

## Practice Exercises

### Easy

1. Sum all elements using linear traversal
2. Find all even numbers using skip traversal
3. Print matrix row by row

### Medium

4. Rotate matrix 90 degrees clockwise
5. Transpose a matrix
6. Print boundary elements of matrix

### Hard

7. Spiral order generation
8. Diagonal sum of matrix
9. Wave traversal of matrix

### Solutions

```python
# Exercise 1: Sum all elements
def sum_elements(arr: list[int]) -> int:
    total = 0
    for num in arr:
        total += num
    return total

# Exercise 2: Find even numbers
def find_evens(arr: list[int]) -> list[int]:
    return [num for num in arr if num % 2 == 0]

# Exercise 3: Print matrix row by row
def print_matrix(matrix: list[list[int]]) -> None:
    for row in matrix:
        print(row)

# Exercise 4: Rotate matrix 90 degrees
def rotate_90_clockwise(matrix: list[list[int]]) -> list[list[int]]:
    n = len(matrix)
    result = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            result[j][n - 1 - i] = matrix[i][j]
    return result

# Exercise 5: Transpose matrix
def transpose(matrix: list[list[int]]) -> list[list[int]]:
    rows, cols = len(matrix), len(matrix[0])
    return [[matrix[j][i] for j in range(rows)] for i in range(cols)]

# Exercise 6: Boundary elements
def boundary_elements(matrix: list[list[int]]) -> list[int]:
    if not matrix or not matrix[0]:
        return []
    
    rows, cols = len(matrix), len(matrix[0])
    result: list[int] = []
    
    for i in range(cols):
        result.append(matrix[0][i])  # Top row
    
    for i in range(1, rows):
        result.append(matrix[i][cols - 1])  # Right column
    
    if rows > 1:
        for i in range(cols - 2, -1, -1):
            result.append(matrix[rows - 1][i])  # Bottom row
    
    if cols > 1:
        for i in range(rows - 2, 0, -1):
            result.append(matrix[i][0])  # Left column
    
    return result
```

---

*Next: [Searching.md](./Searching.md) - Search Algorithms*
