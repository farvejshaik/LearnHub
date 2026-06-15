# Array Basics

> Understand what arrays are, how they work in memory, and master fundamental array operations.

**Phase:** 2 - Linear Structures | **Time:** 2h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Traversal.md)

---

## Table of Contents

1. [What is an Array](#what-is-an-array)
2. [Real-World Analogies](#real-world-analogies)
3. [How Arrays Work in Memory](#how-arrays-work-in-memory)
4. [Static vs Dynamic Arrays](#static-vs-dynamic-arrays)
5. [Python Lists as Dynamic Arrays](#python-lists-as-dynamic-arrays)
6. [Array Operations](#array-operations)
7. [Time Complexity Analysis](#time-complexity-analysis)
8. [Advantages and Disadvantages](#advantages-and-disadvantages)
9. [Common Mistakes](#common-mistakes)
10. [Practice Exercises](#practice-exercises)

---

## What is an Array

An array is a collection of elements stored in **contiguous memory locations**. Each element can be accessed directly using its index.

**Key Properties:**
- Fixed size (static) or resizable (dynamic)
- Elements of the same type (in most languages)
- Zero-indexed (first element at index 0)
- Constant-time access by index

**Python Definition:**

```python
# Creating arrays (lists in Python)
numbers: list[int] = [10, 20, 30, 40, 50]
fruits: list[str] = ["apple", "banana", "cherry"]
mixed: list = [1, "hello", 3.14, True]  # Not recommended
```

---

## Real-World Analogies

### Egg Carton
```
Egg Carton (6 slots):
┌─────┬─────┬─────┬─────┬─────┬─────┐
│  0  │  1  │  2  │  3  │  4  │  5  │
│ egg │ egg │     │ egg │     │ egg │
└─────┴─────┴─────┴─────┴─────┴─────┘
  ↑                            ↑
  First                    Last slot
  slot (0)                 (5)
```

### Parking Lot
```
Parking Lot (5 spaces):
┌───────┬───────┬───────┬───────┬───────┐
│ Car A │ Car B │ EMPTY │ Car C │ Car D │
│  #1   │  #2   │  #3   │  #4   │  #5   │
└───────┴───────┴───────┴───────┴───────┘

- Each space has a number (index)
- You can go directly to any space
- Finding a specific car requires checking each space
```

---

## How Arrays Work in Memory

### Memory Layout

```
Array: [10, 20, 30, 40, 50]
Element size: 4 bytes (integer)

Memory Address:  1000  1004  1008  1012  1016
                ┌─────┬─────┬─────┬─────┬─────┐
                │  10 │  20 │  30 │  40 │  50 │
                └─────┴─────┴─────┴─────┴─────┘
Index:             0     1     2     3     4

Address Formula: base_address + (index × element_size)
Address of arr[3] = 1000 + (3 × 4) = 1012
```

### Why O(1) Access

```python
def get_address(base_addr: int, index: int, elem_size: int = 4) -> int:
    """Calculate memory address of array element."""
    return base_addr + (index * elem_size)

# This is why array access is O(1) - just arithmetic!
```

---

## Static vs Dynamic Arrays

### Static Array

```python
class StaticArray:
    """Fixed-size array implementation."""
    
    def __init__(self, capacity: int) -> None:
        self.capacity = capacity
        self.size = 0
        self.data: list[None] = [None] * capacity
    
    def get(self, index: int) -> any:
        if index < 0 or index >= self.size:
            raise IndexError("Index out of bounds")
        return self.data[index]
    
    def set(self, index: int, value: any) -> None:
        if index < 0 or index >= self.size:
            raise IndexError("Index out of bounds")
        self.data[index] = value
    
    def insert(self, index: int, value: any) -> None:
        if self.size >= self.capacity:
            raise OverflowError("Array is full")
        # Shift elements right
        for i in range(self.size, index, -1):
            self.data[i] = self.data[i - 1]
        self.data[index] = value
        self.size += 1

# Usage
arr = StaticArray(5)
arr.insert(0, 10)
arr.insert(1, 20)
print(arr.get(0))  # 10
print(arr.get(1))  # 20
```

### Dynamic Array

```python
class DynamicArray:
    """Resizable array with automatic capacity management."""
    
    def __init__(self) -> None:
        self.capacity = 2
        self.size = 0
        self.data: list[None] = [None] * self.capacity
    
    def _resize(self) -> None:
        """Double the capacity when full."""
        new_capacity = self.capacity * 2
        new_data: list[None] = [None] * new_capacity
        for i in range(self.size):
            new_data[i] = self.data[i]
        self.data = new_data
        self.capacity = new_capacity
    
    def append(self, value: any) -> None:
        if self.size == self.capacity:
            self._resize()
        self.data[self.size] = value
        self.size += 1
    
    def get(self, index: int) -> any:
        if index < 0 or index >= self.size:
            raise IndexError("Index out of bounds")
        return self.data[index]

# Usage
arr = DynamicArray()
for i in range(10):
    arr.append(i)
    print(f"Added {i}, size: {arr.size}, capacity: {arr.capacity}")
```

---

## Python Lists as Dynamic Arrays

Python lists are dynamic arrays under the hood. They handle resizing automatically.

```python
# Python list operations
arr: list[int] = [1, 2, 3, 4, 5]

# Access - O(1)
first = arr[0]      # 1
last = arr[-1]       # 5

# Append - O(1) amortized
arr.append(6)        # [1, 2, 3, 4, 5, 6]

# Insert at index - O(n)
arr.insert(0, 0)     # [0, 1, 2, 3, 4, 5, 6]
arr.insert(3, 25)    # [0, 1, 2, 25, 3, 4, 5, 6]

# Delete - O(n)
arr.remove(25)       # Remove first occurrence of 25
del arr[0]           # Delete by index
popped = arr.pop()   # Remove and return last element
popped = arr.pop(2)  # Remove and return element at index 2

# Search - O(n)
index = arr.index(4)  # Find index of value 4
count = arr.count(5)  # Count occurrences of 5

# Length - O(1)
length = len(arr)
```

---

## Array Operations

### 1. Access Element

```python
def access_element(arr: list[int], index: int) -> int:
    """Access element at given index. O(1)"""
    if index < 0 or index >= len(arr):
        raise IndexError(f"Index {index} out of bounds")
    return arr[index]

# Example
arr = [10, 20, 30, 40, 50]
print(access_element(arr, 2))  # 30
```

### 2. Search Element

```python
def linear_search(arr: list[int], target: int) -> int:
    """Find index of target element. O(n)"""
    for i in range(len(arr)):
        if arr[i] == target:
            return i
    return -1

# Example
arr = [10, 20, 30, 40, 50]
print(linear_search(arr, 40))  # 3
print(linear_search(arr, 60))  # -1
```

### 3. Insert at End

```python
def insert_end(arr: list[int], value: int) -> list[int]:
    """Insert value at the end. O(1) amortized"""
    arr.append(value)
    return arr

# Example
arr = [10, 20, 30]
insert_end(arr, 40)  # [10, 20, 30, 40]
```

### 4. Insert at Beginning

```python
def insert_beginning(arr: list[int], value: int) -> list[int]:
    """Insert value at the beginning. O(n)"""
    arr.insert(0, value)
    return arr

# Example
arr = [10, 20, 30]
insert_beginning(arr, 5)  # [5, 10, 20, 30]
```

### 5. Insert at Index

```python
def insert_at_index(arr: list[int], index: int, value: int) -> list[int]:
    """Insert value at specific index. O(n)"""
    if index < 0 or index > len(arr):
        raise IndexError("Index out of bounds")
    arr.insert(index, value)
    return arr

# Example
arr = [10, 20, 30, 40]
insert_at_index(arr, 2, 25)  # [10, 20, 25, 30, 40]
```

### 6. Delete from End

```python
def delete_end(arr: list[int]) -> int:
    """Remove and return last element. O(1)"""
    if not arr:
        raise IndexError("Array is empty")
    return arr.pop()

# Example
arr = [10, 20, 30, 40]
removed = delete_end(arr)  # Returns 40, arr is [10, 20, 30]
```

### 7. Delete from Beginning

```python
def delete_beginning(arr: list[int]) -> int:
    """Remove and return first element. O(n)"""
    if not arr:
        raise IndexError("Array is empty")
    return arr.pop(0)

# Example
arr = [10, 20, 30, 40]
removed = delete_beginning(arr)  # Returns 10, arr is [20, 30, 40]
```

### 8. Delete by Value

```python
def delete_by_value(arr: list[int], value: int) -> bool:
    """Delete first occurrence of value. O(n)"""
    try:
        arr.remove(value)
        return True
    except ValueError:
        return False

# Example
arr = [10, 20, 30, 20, 40]
delete_by_value(arr, 20)  # Returns True, arr is [10, 30, 20, 40]
```

---

## Time Complexity Analysis

```
Operation              Time Complexity    Why
─────────────────────────────────────────────────────────
Access by index        O(1)               Direct calculation
Search (unsorted)      O(n)               Must check each element
Search (sorted)        O(log n)           Binary search possible
Insert at end          O(1)*              *Amortized, occasional resize
Insert at beginning    O(n)               Must shift all elements
Insert at index        O(n)               Must shift elements
Delete from end        O(1)               Just remove last
Delete from beginning  O(n)               Must shift all elements
Delete by value        O(n)               Search + shift
```

### Amortized Analysis

```
Dynamic Array Append Operations:

Capacity: 2 → 4 → 8 → 16 → 32
Operations: 1 + 1 + 1 + ... + 1 (n times)
Resizes: 0 + 1 + 2 + 4 + ... + n/2

Total operations ≈ n + n/2 = 3n/2
Amortized cost per operation ≈ O(1)
```

---

## Advantages and Disadvantages

### Advantages

```python
"""
1. Fast access: O(1) by index
2. Memory efficient: No extra pointers/references
3. Cache friendly: Contiguous memory improves cache performance
4. Easy to implement and use
5. Random access capability
"""
```

### Disadvantages

```python
"""
1. Fixed size (static arrays)
2. Expensive insertion/deletion in middle: O(n)
3. Wasted memory if not fully utilized (static)
4. Cannot store different data types (in most languages)
5. Shifting elements is expensive
"""
```

---

## Common Mistakes

### 1. Index Out of Bounds

```python
# Wrong
arr = [1, 2, 3]
# print(arr[3])  # IndexError!

# Correct
arr = [1, 2, 3]
if 0 <= index < len(arr):
    print(arr[index])
```

### 2. Modifying While Iterating

```python
# Wrong - skips elements
arr = [1, 2, 3, 4, 5]
for i in range(len(arr)):
    if arr[i] % 2 == 0:
        arr.remove(arr[i])  # Bug!

# Correct - iterate backwards or create new list
arr = [1, 2, 3, 4, 5]
arr = [x for x in arr if x % 2 != 0]  # [1, 3, 5]
```

### 3. Off-by-One Errors

```python
# Wrong
arr = [1, 2, 3, 4, 5]
for i in range(1, len(arr)):  # Skips first element
    print(arr[i])

# Correct
for i in range(len(arr)):
    print(arr[i])
```

### 4. Empty Array Check

```python
# Wrong - crashes on empty array
arr = []
first = arr[0]  # IndexError!

# Correct
arr = []
if arr:
    first = arr[0]
```

---

## Practice Exercises

### Easy

1. Find the maximum element in an array
2. Reverse an array in place
3. Check if array is sorted
4. Remove duplicates from sorted array
5. Merge two sorted arrays

### Medium

6. Rotate array by k positions
7. Find the second largest element
8. Move all zeros to end
9. Sort array of 0s, 1s, and 2s
10. Find equilibrium index

### Solutions

```python
# Exercise 1: Find Maximum
def find_max(arr: list[int]) -> int:
    if not arr:
        raise ValueError("Empty array")
    max_val = arr[0]
    for num in arr[1:]:
        if num > max_val:
            max_val = num
    return max_val

# Exercise 2: Reverse Array
def reverse_array(arr: list[int]) -> list[int]:
    left, right = 0, len(arr) - 1
    while left < right:
        arr[left], arr[right] = arr[right], arr[left]
        left += 1
        right -= 1
    return arr

# Exercise 3: Check Sorted
def is_sorted(arr: list[int]) -> bool:
    for i in range(len(arr) - 1):
        if arr[i] > arr[i + 1]:
            return False
    return True

# Exercise 4: Remove Duplicates (sorted array)
def remove_duplicates(arr: list[int]) -> int:
    if not arr:
        return 0
    write_index = 1
    for i in range(1, len(arr)):
        if arr[i] != arr[i - 1]:
            arr[write_index] = arr[i]
            write_index += 1
    return write_index

# Exercise 5: Merge Sorted Arrays
def merge_sorted(arr1: list[int], arr2: list[int]) -> list[int]:
    result: list[int] = []
    i = j = 0
    while i < len(arr1) and j < len(arr2):
        if arr1[i] <= arr2[j]:
            result.append(arr1[i])
            i += 1
        else:
            result.append(arr2[j])
            j += 1
    result.extend(arr1[i:])
    result.extend(arr2[j:])
    return result
```

---

*Next: [Traversal.md](./Traversal.md) - Array Traversal Patterns*
