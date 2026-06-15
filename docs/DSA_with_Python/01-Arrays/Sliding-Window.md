# Sliding Window Technique

> Master the sliding window pattern for solving array and string problems efficiently.

**Phase:** 2 - Linear Structures | **Time:** 2h

[Back to Index](../README.md) | [Previous](./Searching.md) | [Next](./Prefix-Sum.md)

---

## Table of Contents

1. [What is Sliding Window](#what-is-sliding-window)
2. [Fixed-Size Window](#fixed-size-window)
3. [Variable-Size Window](#variable-size-window)
4. [Common Problems](#common-problems)
5. [Pattern Recognition](#pattern-recognition)
6. [Time Complexity](#time-complexity)
7. [Practice Exercises](#practice-exercises)

---

## What is Sliding Window

A technique that uses a window (subarray) of fixed or variable size that slides over the data to solve problems efficiently.

### Visual Representation

```
Array: [1, 3, 2, 6, -1, 4, 1, 8, 2]
Window size: 5

Step 1: [1, 3, 2, 6, -1] 4  1  8  2  → sum = 11
Step 2:  1 [3, 2, 6, -1, 4] 1  8  2  → sum = 14
Step 3:  1  3 [2, 6, -1, 4, 1] 8  2  → sum = 12
Step 4:  1  3  2 [6, -1, 4, 1, 8] 2  → sum = 18
Step 5:  1  3  2  6 [-1, 4, 1, 8, 2] → sum = 14
```

### Why Use Sliding Window

```
Brute Force: Check all subarrays → O(n²)
Sliding Window: Slide and update → O(n)

Key Insight: When window slides by 1, we only need to:
1. Add new element entering window
2. Remove old element leaving window
```

---

## Fixed-Size Window

Window size remains constant throughout the traversal.

### Template

```python
def fixed_window(arr: list[int], k: int) -> list[int]:
    """Process array with fixed window of size k."""
    n = len(arr)
    if n < k:
        return []
    
    result: list[int] = []
    
    # Initialize first window
    window_sum = sum(arr[:k])
    result.append(window_sum)
    
    # Slide the window
    for i in range(k, n):
        window_sum += arr[i] - arr[i - k]
        result.append(window_sum)
    
    return result

# Example
arr = [1, 3, 2, 6, -1, 4, 1, 8, 2]
print(fixed_window(arr, 5))  # [11, 14, 12, 18, 14]
```

### Maximum Sum Subarray of Size K

```python
def max_sum_subarray(arr: list[int], k: int) -> int:
    """Find maximum sum of subarray of size k."""
    n = len(arr)
    if n < k:
        return 0
    
    # Calculate sum of first window
    window_sum = sum(arr[:k])
    max_sum = window_sum
    
    # Slide the window
    for i in range(k, n):
        window_sum += arr[i] - arr[i - k]
        max_sum = max(max_sum, window_sum)
    
    return max_sum

# Example
arr = [1, 4, 2, 10, 2, 3, 1, 0, 20]
print(max_sum_subarray(arr, 4))  # 24 (subarray [3, 1, 0, 20])
```

### Average of All Subarrays of Size K

```python
def average_subarrays(arr: list[int], k: int) -> list[float]:
    """Find average of all subarrays of size k."""
    n = len(arr)
    if n < k:
        return []
    
    result: list[float] = []
    window_sum = sum(arr[:k])
    result.append(window_sum / k)
    
    for i in range(k, n):
        window_sum += arr[i] - arr[i - k]
        result.append(window_sum / k)
    
    return result

# Example
arr = [1, 3, 2, 6, -1, 4, 1, 8, 2]
print(average_subarrays(arr, 5))  # [2.2, 2.8, 2.4, 3.6, 2.8]
```

---

## Variable-Size Window

Window size changes based on conditions (typically shrinking from left).

### Template

```python
def variable_window(arr: list[int], condition: callable) -> int:
    """Process array with variable window size."""
    left = 0
    result = 0
    window_state = {}  # Track window state
    
    for right in range(len(arr)):
        # Add element at right to window
        # Update window_state
        
        while condition(window_state):
            # Remove element at left from window
            # Update window_state
            left += 1
        
        # Update result
    
    return result
```

### Longest Substring with At Most K Distinct Characters

```python
def longest_substring_k_distinct(s: str, k: int) -> int:
    """Find length of longest substring with at most k distinct characters."""
    if k == 0:
        return 0
    
    left = 0
    char_count: dict[str, int] = {}
    max_length = 0
    
    for right in range(len(s)):
        # Add character at right
        char_count[s[right]] = char_count.get(s[right], 0) + 1
        
        # Shrink window if too many distinct characters
        while len(char_count) > k:
            char_count[s[left]] -= 1
            if char_count[s[left]] == 0:
                del char_count[s[left]]
            left += 1
        
        # Update max length
        max_length = max(max_length, right - left + 1)
    
    return max_length

# Example
print(longest_substring_k_distinct("eceba", 2))  # 3 ("ece")
```

### Minimum Window Substring

```python
def min_window_substring(s: str, t: str) -> str:
    """Find minimum window in s that contains all characters of t."""
    if not t or not s:
        return ""
    
    # Count characters in t
    t_count: dict[str, int] = {}
    for char in t:
        t_count[char] = t_count.get(char, 0) + 1
    
    required = len(t_count)
    formed = 0
    window_count: dict[str, int] = {}
    
    left = 0
    min_len = float('inf')
    min_left = 0
    
    for right in range(len(s)):
        # Add character at right
        char = s[right]
        window_count[char] = window_count.get(char, 0) + 1
        
        # Check if this character satisfies requirement
        if char in t_count and window_count[char] == t_count[char]:
            formed += 1
        
        # Try to shrink window
        while formed == required:
            # Update minimum window
            if right - left + 1 < min_len:
                min_len = right - left + 1
                min_left = left
            
            # Remove character at left
            left_char = s[left]
            window_count[left_char] -= 1
            if left_char in t_count and window_count[left_char] < t_count[left_char]:
                formed -= 1
            
            left += 1
    
    return "" if min_len == float('inf') else s[min_left:min_left + min_len]

# Example
print(min_window_substring("ADOBECODEBANC", "ABC"))  # "BANC"
```

### Longest Substring Without Repeating Characters

```python
def length_of_longest_substring(s: str) -> int:
    """Find length of longest substring without repeating characters."""
    char_index: dict[str, int] = {}
    left = 0
    max_length = 0
    
    for right in range(len(s)):
        # If character already in window, move left pointer
        if s[right] in char_index and char_index[s[right]] >= left:
            left = char_index[s[right]] + 1
        
        # Update character index
        char_index[s[right]] = right
        
        # Update max length
        max_length = max(max_length, right - left + 1)
    
    return max_length

# Example
print(length_of_longest_substring("abcabcbb"))  # 3 ("abc")
```

---

## Common Problems

### 1. Maximum Sum of Subarray of Size K

```python
def max_sum_subarray(arr: list[int], k: int) -> int:
    """Find maximum sum of contiguous subarray of size k."""
    if len(arr) < k:
        return 0
    
    window_sum = sum(arr[:k])
    max_sum = window_sum
    
    for i in range(k, len(arr)):
        window_sum += arr[i] - arr[i - k]
        max_sum = max(max_sum, window_sum)
    
    return max_sum

# Test
arr = [2, 1, 5, 1, 3, 2]
print(max_sum_subarray(arr, 3))  # 9 (subarray [5, 1, 3])
```

### 2. Longest Substring with K Distinct Characters

```python
def longest_k_distinct(s: str, k: int) -> int:
    """Find length of longest substring with at most k distinct characters."""
    if k == 0:
        return 0
    
    char_count: dict[str, int] = {}
    left = 0
    max_length = 0
    
    for right in range(len(s)):
        char_count[s[right]] = char_count.get(s[right], 0) + 1
        
        while len(char_count) > k:
            char_count[s[left]] -= 1
            if char_count[s[left]] == 0:
                del char_count[s[left]]
            left += 1
        
        max_length = max(max_length, right - left + 1)
    
    return max_length

# Test
print(longest_k_distinct("araaci", 2))  # 4 ("araa")
```

### 3. Minimum Size Subarray Sum

```python
def min_subarray_sum(arr: list[int], target: int) -> int:
    """Find minimum length subarray with sum >= target."""
    left = 0
    current_sum = 0
    min_length = float('inf')
    
    for right in range(len(arr)):
        current_sum += arr[right]
        
        while current_sum >= target:
            min_length = min(min_length, right - left + 1)
            current_sum -= arr[left]
            left += 1
    
    return 0 if min_length == float('inf') else min_length

# Test
arr = [2, 3, 1, 2, 4, 3]
print(min_subarray_sum(arr, 7))  # 2 ([4, 3])
```

### 4. Permutation in String

```python
def check_inclusion(s1: str, s2: str) -> bool:
    """Check if s2 contains any permutation of s1."""
    if len(s1) > len(s2):
        return False
    
    s1_count = [0] * 26
    s2_count = [0] * 26
    
    for i in range(len(s1)):
        s1_count[ord(s1[i]) - ord('a')] += 1
        s2_count[ord(s2[i]) - ord('a')] += 1
    
    if s1_count == s2_count:
        return True
    
    for i in range(len(s1), len(s2)):
        s2_count[ord(s2[i]) - ord('a')] += 1
        s2_count[ord(s2[i - len(s1)]) - ord('a')] -= 1
        
        if s1_count == s2_count:
            return True
    
    return False

# Test
print(check_inclusion("ab", "eidbaooo"))  # True
print(check_inclusion("ab", "eidboaoo"))  # False
```

### 5. Maximum Number of Vowels in Substring

```python
def max_vowels(s: str, k: int) -> int:
    """Find maximum number of vowels in any substring of length k."""
    vowels = set('aeiou')
    
    # Count vowels in first window
    current_count = sum(1 for c in s[:k] if c in vowels)
    max_count = current_count
    
    # Slide the window
    for i in range(k, len(s)):
        if s[i] in vowels:
            current_count += 1
        if s[i - k] in vowels:
            current_count -= 1
        
        max_count = max(max_count, current_count)
    
    return max_count

# Test
print(max_vowels("abciiidef", 3))  # 3 ("iii")
```

---

## Pattern Recognition

### When to Use Sliding Window

```
✓ Problem involves contiguous subarray/substring
✓ Problem asks for:
  - Maximum/minimum sum of size k
  - Longest/shortest substring with condition
  - Number of subarrays satisfying condition
✓ Input is array or string

✗ Problem involves non-contiguous elements
✗ Problem requires sorting first
✗ Problem is about all possible combinations
```

### Fixed vs Variable Window

```
Fixed Window:
- Window size is given (k)
- Simple slide: add right, remove left
- Examples: Max sum subarray, average of subarrays

Variable Window:
- Window size changes based on condition
- Shrink when condition violated
- Examples: Longest substring with k distinct, min window substring
```

---

## Time Complexity

| Problem Type | Time | Space |
|--------------|------|-------|
| Fixed Window | O(n) | O(1) |
| Variable Window | O(n) | O(k) |
| Hash Map in Window | O(n) | O(k) |

---

## Practice Exercises

### Easy

1. Average of all subarrays of size K
2. Maximum average subarray I
3. Count number of subarrays with sum less than k

### Medium

4. Longest substring with at most two distinct characters
5. Subarrays with K different integers
6. Minimum window substring

### Hard

7. Sliding window maximum
8. Shortest subarray with sum at least k
9. Minimum number of swaps to make strings equal

### Solutions

```python
# Exercise 1: Average of Subarrays
def average_subarrays(arr: list[int], k: int) -> list[float]:
    result: list[float] = []
    window_sum = sum(arr[:k])
    result.append(window_sum / k)
    
    for i in range(k, len(arr)):
        window_sum += arr[i] - arr[i - k]
        result.append(window_sum / k)
    
    return result

# Exercise 2: Maximum Average Subarray
def find_max_average(arr: list[int], k: int) -> float:
    window_sum = sum(arr[:k])
    max_sum = window_sum
    
    for i in range(k, len(arr)):
        window_sum += arr[i] - arr[i - k]
        max_sum = max(max_sum, window_sum)
    
    return max_sum / k

# Exercise 3: Count Subarrays with Sum < k
def count_subarrays(arr: list[int], k: int) -> int:
    left = 0
    current_sum = 0
    count = 0
    
    for right in range(len(arr)):
        current_sum += arr[right]
        
        while current_sum >= k and left <= right:
            current_sum -= arr[left]
            left += 1
        
        count += right - left + 1
    
    return count

# Exercise 4: Longest Substring with At Most 2 Distinct
def longest_at_most_two(s: str) -> int:
    char_count: dict[str, int] = {}
    left = 0
    max_length = 0
    
    for right in range(len(s)):
        char_count[s[right]] = char_count.get(s[right], 0) + 1
        
        while len(char_count) > 2:
            char_count[s[left]] -= 1
            if char_count[s[left]] == 0:
                del char_count[s[left]]
            left += 1
        
        max_length = max(max_length, right - left + 1)
    
    return max_length

# Exercise 5: Subarrays with K Different Integers
def subarrays_with_k_distinct(arr: list[int], k: int) -> int:
    def at_most(k: int) -> int:
        count: dict[int, int] = {}
        left = 0
        result = 0
        
        for right in range(len(arr)):
            count[arr[right]] = count.get(arr[right], 0) + 1
            
            while len(count) > k:
                count[arr[left]] -= 1
                if count[arr[left]] == 0:
                    del count[arr[left]]
                left += 1
            
            result += right - left + 1
        
        return result
    
    return at_most(k) - at_most(k - 1)

# Exercise 6: Minimum Window Substring (reviewed)
def min_window(s: str, t: str) -> str:
    if not t or not s:
        return ""
    
    t_count: dict[str, int] = {}
    for c in t:
        t_count[c] = t_count.get(c, 0) + 1
    
    required = len(t_count)
    formed = 0
    window_count: dict[str, int] = {}
    
    left = 0
    min_len = float('inf')
    min_left = 0
    
    for right in range(len(s)):
        char = s[right]
        window_count[char] = window_count.get(char, 0) + 1
        
        if char in t_count and window_count[char] == t_count[char]:
            formed += 1
        
        while formed == required:
            if right - left + 1 < min_len:
                min_len = right - left + 1
                min_left = left
            
            left_char = s[left]
            window_count[left_char] -= 1
            if left_char in t_count and window_count[left_char] < t_count[left_char]:
                formed -= 1
            left += 1
    
    return "" if min_len == float('inf') else s[min_left:min_left + min_len]
```

---

*Next: [Prefix-Sum.md](./Prefix-Sum.md) - Prefix Sum Technique*
