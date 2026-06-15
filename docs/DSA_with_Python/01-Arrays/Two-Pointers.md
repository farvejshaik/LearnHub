# Two Pointers Technique

> Master the two pointers pattern for solving array and string problems efficiently.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./Prefix-Sum.md) | [Next](./Problems.md)

---

## Table of Contents

1. [What is Two Pointers](#what-is-two-pointers)
2. [Opposite Direction Pointers](#opposite-direction-pointers)
3. [Same Direction Pointers (Fast/Slow)](#same-direction-pointers-fastslow)
4. [Common Problems](#common-problems)
5. [Pattern Recognition](#pattern-recognition)
6. [Time Complexity](#time-complexity)
7. [Practice Exercises](#practice-exercises)

---

## What is Two Pointers

A technique using two pointers that move through an array to solve problems in linear time.

### Types of Two Pointers

```
1. Opposite Direction: Pointers start at ends, move toward center
   [→ . . . . . ←]

2. Same Direction (Fast/Slow): Both move same direction, different speeds
   [→ → → → → →]

3. Same Direction (Sliding Window): Both move same direction, window size varies
   [→ . . . → . .]
```

---

## Opposite Direction Pointers

Pointers start at opposite ends and move toward each other.

### Template

```python
def opposite_pointers(arr: list[int]) -> int:
    left, right = 0, len(arr) - 1
    
    while left < right:
        # Process elements at left and right
        current_sum = arr[left] + arr[right]
        
        if condition_met(current_sum):
            return result
        
        if current_sum < target:
            left += 1  # Need larger sum
        else:
            right -= 1  # Need smaller sum
    
    return -1
```

### Two Sum II (Sorted Array)

```python
def two_sum_ii(numbers: list[int], target: int) -> list[int]:
    """Find two numbers that add up to target in sorted array."""
    left, right = 0, len(numbers) - 1
    
    while left < right:
        current_sum = numbers[left] + numbers[right]
        
        if current_sum == target:
            return [left + 1, right + 1]  # 1-indexed
        elif current_sum < target:
            left += 1
        else:
            right -= 1
    
    return []

# Example
numbers = [2, 7, 11, 15]
print(two_sum_ii(numbers, 9))  # [1, 2]
```

### Container With Most Water

```python
def max_area(height: list[int]) -> int:
    """Find maximum area of water container."""
    left, right = 0, len(height) - 1
    max_water = 0
    
    while left < right:
        # Calculate current area
        width = right - left
        h = min(height[left], height[right])
        current_area = width * h
        max_water = max(max_water, current_area)
        
        # Move pointer with smaller height
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    
    return max_water

# Example
height = [1, 8, 6, 2, 5, 4, 8, 3, 7]
print(max_area(height))  # 49
```

### Valid Palindrome

```python
def is_palindrome(s: str) -> bool:
    """Check if string is palindrome (alphanumeric only)."""
    left, right = 0, len(s) - 1
    
    while left < right:
        # Skip non-alphanumeric characters
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        
        # Compare characters
        if s[left].lower() != s[right].lower():
            return False
        
        left += 1
        right -= 1
    
    return True

# Example
print(is_palindrome("A man, a plan, a canal: Panama"))  # True
print(is_palindrome("race a car"))  # False
```

### 3Sum

```python
def three_sum(nums: list[int]) -> list[list[int]]:
    """Find all unique triplets that sum to zero."""
    nums.sort()
    result: list[list[int]] = []
    
    for i in range(len(nums) - 2):
        # Skip duplicate first elements
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        
        left, right = i + 1, len(nums) - 1
        
        while left < right:
            total = nums[i] + nums[left] + nums[right]
            
            if total == 0:
                result.append([nums[i], nums[left], nums[right]])
                
                # Skip duplicates
                while left < right and nums[left] == nums[left + 1]:
                    left += 1
                while left < right and nums[right] == nums[right - 1]:
                    right -= 1
                
                left += 1
                right -= 1
            elif total < 0:
                left += 1
            else:
                right -= 1
    
    return result

# Example
nums = [-1, 0, 1, 2, -1, -4]
print(three_sum(nums))  # [[-1, -1, 2], [-1, 0, 1]]
```

---

## Same Direction Pointers (Fast/Slow)

Two pointers moving in the same direction at different speeds.

### Detect Cycle (Floyd's Algorithm)

```python
def has_cycle(nums: list[int]) -> bool:
    """Detect cycle in array using Floyd's algorithm."""
    slow = fast = 0
    
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        
        if slow == fast:
            return True
        if fast >= len(nums) or nums[fast] >= len(nums):
            return False

# Example
nums = [1, 3, 4, 2, 2]
print(has_cycle(nums))  # True
```

### Find Duplicate Number

```python
def find_duplicate(nums: list[int]) -> int:
    """Find the duplicate number using Floyd's algorithm."""
    # Phase 1: Find intersection point
    slow = fast = nums[0]
    
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    
    # Phase 2: Find entrance to cycle
    slow = nums[0]
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    
    return slow

# Example
nums = [1, 3, 4, 2, 2]
print(find_duplicate(nums))  # 2
```

### Remove Duplicates from Sorted Array

```python
def remove_duplicates(nums: list[int]) -> int:
    """Remove duplicates in-place, return new length."""
    if not nums:
        return 0
    
    slow = 0
    
    for fast in range(1, len(nums)):
        if nums[fast] != nums[slow]:
            slow += 1
            nums[slow] = nums[fast]
    
    return slow + 1

# Example
nums = [1, 1, 2]
length = remove_duplicates(nums)
print(nums[:length])  # [1, 2]
```

### Move Zeroes

```python
def move_zeroes(nums: list[int]) -> None:
    """Move all zeroes to end while maintaining order."""
    slow = 0
    
    for fast in range(len(nums)):
        if nums[fast] != 0:
            nums[slow], nums[fast] = nums[fast], nums[slow]
            slow += 1

# Example
nums = [0, 1, 0, 3, 12]
move_zeroes(nums)
print(nums)  # [1, 3, 12, 0, 0]
```

### Remove Element

```python
def remove_element(nums: list[int], val: int) -> int:
    """Remove all occurrences of val in-place."""
    slow = 0
    
    for fast in range(len(nums)):
        if nums[fast] != val:
            nums[slow] = nums[fast]
            slow += 1
    
    return slow

# Example
nums = [3, 2, 2, 3]
length = remove_element(nums, 3)
print(nums[:length])  # [2, 2]
```

---

## Common Problems

### 1. Two Sum (Unsorted Array)

```python
def two_sum(nums: list[int], target: int) -> list[int]:
    """Find two numbers that add up to target."""
    num_index: dict[int, int] = {}
    
    for i, num in enumerate(nums):
        complement = target - num
        
        if complement in num_index:
            return [num_index[complement], i]
        
        num_index[num] = i
    
    return []

# Example
nums = [2, 7, 11, 15]
print(two_sum(nums, 9))  # [0, 1]
```

### 2. Is Subsequence

```python
def is_subsequence(s: str, t: str) -> bool:
    """Check if s is a subsequence of t."""
    i = j = 0
    
    while i < len(s) and j < len(t):
        if s[i] == t[j]:
            i += 1
        j += 1
    
    return i == len(s)

# Example
print(is_subsequence("abc", "ahbgdc"))  # True
print(is_subsequence("axc", "ahbgdc"))  # False
```

### 3. Squares of a Sorted Array

```python
def sorted_squares(nums: list[int]) -> list[int]:
    """Return squares of numbers in sorted order."""
    n = len(nums)
    result = [0] * n
    left, right = 0, n - 1
    pos = n - 1
    
    while left <= right:
        left_square = nums[left] ** 2
        right_square = nums[right] ** 2
        
        if left_square > right_square:
            result[pos] = left_square
            left += 1
        else:
            result[pos] = right_square
            right -= 1
        
        pos -= 1
    
    return result

# Example
nums = [-4, -1, 0, 3, 10]
print(sorted_squares(nums))  # [0, 1, 9, 16, 100]
```

### 4. Sort Colors (Dutch National Flag)

```python
def sort_colors(nums: list[int]) -> None:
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

# Example
nums = [2, 0, 2, 1, 1, 0]
sort_colors(nums)
print(nums)  # [0, 0, 1, 1, 2, 2]
```

### 5. Merge Sorted Arrays

```python
def merge(nums1: list[int], m: int, nums2: list[int], n: int) -> None:
    """Merge nums2 into nums1 in-place."""
    p1 = m - 1
    p2 = n - 1
    p = m + n - 1
    
    while p1 >= 0 and p2 >= 0:
        if nums1[p1] > nums2[p2]:
            nums1[p] = nums1[p1]
            p1 -= 1
        else:
            nums1[p] = nums2[p2]
            p2 -= 1
        p -= 1
    
    # Copy remaining elements
    nums1[:p2 + 1] = nums2[:p2 + 1]

# Example
nums1 = [1, 2, 3, 0, 0, 0]
nums2 = [2, 5, 6]
merge(nums1, 3, nums2, 3)
print(nums1)  # [1, 2, 2, 3, 5, 6]
```

---

## Pattern Recognition

### When to Use Two Pointers

```
✓ Array is sorted (or can be sorted)
✓ Problem involves pairs or triplets
✓ Need to find elements that satisfy a condition
✓ Problem asks for:
  - Two numbers that sum to target
  - Container with most water
  - Palindrome checking
  - Removing duplicates

✗ Problem requires all combinations
✗ Array is unsorted and cannot be sorted
✗ Problem involves more than 2 elements in combination
```

### Choosing Pointer Movement

```
Opposite Direction:
- Sorted array
- Two numbers sum to target
- Palindrome problems
- Container/water problems

Same Direction (Fast/Slow):
- Cycle detection
- Finding middle of linked list
- Removing duplicates
- Moving elements

Same Direction (Sliding Window):
- Contiguous subarray problems
- Maximum/minimum window
- Substring problems
```

---

## Time Complexity

| Problem Type | Time | Space |
|--------------|------|-------|
| Two Sum (Sorted) | O(n) | O(1) |
| Two Sum (Unsorted) | O(n) | O(n) |
| 3Sum | O(n²) | O(1) |
| Container Most Water | O(n) | O(1) |
| Palindrome Check | O(n) | O(1) |
| Remove Duplicates | O(n) | O(1) |

---

## Practice Exercises

### Easy

1. Valid palindrome II
2. Remove duplicates from sorted array II
3. Intersection of two arrays

### Medium

4. 3Sum closest
5. 4Sum
6. Partition labels

### Hard

7. Minimum window substring
8. Shortest unsorted subarray
9. Trapping rain water

### Solutions

```python
# Exercise 1: Valid Palindrome II
def valid_palindrome_ii(s: str) -> bool:
    def is_palindrome(left: int, right: int) -> bool:
        while left < right:
            if s[left] != s[right]:
                return False
            left += 1
            right -= 1
        return True
    
    left, right = 0, len(s) - 1
    
    while left < right:
        if s[left] != s[right]:
            return is_palindrome(left + 1, right) or is_palindrome(left, right - 1)
        left += 1
        right -= 1
    
    return True

# Exercise 2: Remove Duplicates II
def remove_duplicates_ii(nums: list[int]) -> int:
    if len(nums) <= 2:
        return len(nums)
    
    slow = 2
    
    for fast in range(2, len(nums)):
        if nums[fast] != nums[slow - 2]:
            nums[slow] = nums[fast]
            slow += 1
    
    return slow

# Exercise 3: Intersection of Two Arrays
def intersection(nums1: list[int], nums2: list[int]) -> list[int]:
    nums1.sort()
    nums2.sort()
    
    i = j = 0
    result: list[int] = []
    
    while i < len(nums1) and j < len(nums2):
        if nums1[i] < nums2[j]:
            i += 1
        elif nums1[i] > nums2[j]:
            j += 1
        else:
            if not result or result[-1] != nums1[i]:
                result.append(nums1[i])
            i += 1
            j += 1
    
    return result

# Exercise 4: 3Sum Closest
def three_sum_closest(nums: list[int], target: int) -> int:
    nums.sort()
    closest = float('inf')
    
    for i in range(len(nums) - 2):
        left, right = i + 1, len(nums) - 1
        
        while left < right:
            total = nums[i] + nums[left] + nums[right]
            
            if abs(total - target) < abs(closest - target):
                closest = total
            
            if total < target:
                left += 1
            else:
                right -= 1
    
    return closest

# Exercise 5: 4Sum
def four_sum(nums: list[int], target: int) -> list[list[int]]:
    nums.sort()
    result: list[list[int]] = []
    
    for i in range(len(nums) - 3):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        
        for j in range(i + 1, len(nums) - 2):
            if j > i + 1 and nums[j] == nums[j - 1]:
                continue
            
            left, right = j + 1, len(nums) - 1
            
            while left < right:
                total = nums[i] + nums[j] + nums[left] + nums[right]
                
                if total == target:
                    result.append([nums[i], nums[j], nums[left], nums[right]])
                    
                    while left < right and nums[left] == nums[left + 1]:
                        left += 1
                    while left < right and nums[right] == nums[right - 1]:
                        right -= 1
                    
                    left += 1
                    right -= 1
                elif total < target:
                    left += 1
                else:
                    right -= 1
    
    return result

# Exercise 6: Partition Labels
def partition_labels(s: str) -> list[int]:
    last_occurrence = {c: i for i, c in enumerate(s)}
    
    result: list[int] = []
    start = end = 0
    
    for i, c in enumerate(s):
        end = max(end, last_occurrence[c])
        
        if i == end:
            result.append(end - start + 1)
            start = i + 1
    
    return result

# Exercise 7: Trapping Rain Water
def trap(height: list[int]) -> int:
    if not height:
        return 0
    
    left, right = 0, len(height) - 1
    left_max = right_max = 0
    water = 0
    
    while left < right:
        if height[left] < height[right]:
            if height[left] >= left_max:
                left_max = height[left]
            else:
                water += left_max - height[left]
            left += 1
        else:
            if height[right] >= right_max:
                right_max = height[right]
            else:
                water += right_max - height[right]
            right -= 1
    
    return water
```

---

*Next: [Problems.md](./Problems.md) - Curated Problems*
