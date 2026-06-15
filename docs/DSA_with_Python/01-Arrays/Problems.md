# Array Problems

> Solve 13 curated problems from Easy to Hard using array techniques.

**Phase:** 2 - Linear Structures | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Two-Pointers.md) | [Next](../02-Linked-Lists/README.md)

---

## Easy Problems

### 1. Two Sum

Given an array and target, return indices of two numbers that add up to target.

```python
# Brute Force: O(n²) time, O(1) space
def two_sum_brute(nums: list[int], target: int) -> list[int]:
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []

# Optimal: O(n) time, O(n) space
def two_sum(nums: list[int], target: int) -> list[int]:
    num_index: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in num_index:
            return [num_index[complement], i]
        num_index[num] = i
    return []
```

---

### 2. Best Time to Buy and Sell Stock

Find maximum profit from buying and selling once.

```python
# Brute Force: O(n²) time, O(1) space
def max_profit_brute(prices: list[int]) -> int:
    max_profit = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            max_profit = max(max_profit, prices[j] - prices[i])
    return max_profit

# Optimal: O(n) time, O(1) space
def max_profit(prices: list[int]) -> int:
    min_price = prices[0]
    max_profit = 0
    for price in prices[1:]:
        max_profit = max(max_profit, price - min_price)
        min_price = min(min_price, price)
    return max_profit
```

---

### 3. Maximum Subarray (Kadane's Algorithm)

Find contiguous subarray with largest sum.

```python
# Brute Force: O(n²) time, O(1) space
def max_subarray_brute(nums: list[int]) -> int:
    max_sum = float('-inf')
    for i in range(len(nums)):
        current_sum = 0
        for j in range(i, len(nums)):
            current_sum += nums[j]
            max_sum = max(max_sum, current_sum)
    return max_sum

# Optimal (Kadane's): O(n) time, O(1) space
def max_subarray(nums: list[int]) -> int:
    max_sum = current_sum = nums[0]
    for num in nums[1:]:
        current_sum = max(num, current_sum + num)
        max_sum = max(max_sum, current_sum)
    return max_sum
```

---

### 4. Merge Sorted Array

Merge nums2 into nums1 in-place.

```python
# Brute Force: O((m+n) log(m+n)) time
def merge_brute(nums1: list[int], m: int, nums2: list[int], n: int) -> None:
    for i in range(n):
        nums1[m + i] = nums2[i]
    nums1.sort()

# Optimal: O(m+n) time, O(1) space
def merge(nums1: list[int], m: int, nums2: list[int], n: int) -> None:
    p1, p2, p = m - 1, n - 1, m + n - 1
    while p1 >= 0 and p2 >= 0:
        if nums1[p1] > nums2[p2]:
            nums1[p] = nums1[p1]
            p1 -= 1
        else:
            nums1[p] = nums2[p2]
            p2 -= 1
        p -= 1
    nums1[:p2 + 1] = nums2[:p2 + 1]
```

---

### 5. Contains Duplicate

Return true if any element appears twice.

```python
# Brute Force: O(n²) time, O(1) space
def contains_duplicate_brute(nums: list[int]) -> bool:
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False

# Optimal: O(n) time, O(n) space
def contains_duplicate(nums: list[int]) -> bool:
    seen: set[int] = set()
    for num in nums:
        if num in seen:
            return True
        seen.add(num)
    return False
```

---

## Medium Problems

### 6. 3Sum

Find all unique triplets that sum to zero.

```python
# Brute Force: O(n³) time
def three_sum_brute(nums: list[int]) -> list[list[int]]:
    result: list[list[int]] = []
    nums.sort()
    for i in range(len(nums) - 2):
        for j in range(i + 1, len(nums) - 1):
            for k in range(j + 1, len(nums)):
                if nums[i] + nums[j] + nums[k] == 0:
                    triplet = [nums[i], nums[j], nums[k]]
                    if triplet not in result:
                        result.append(triplet)
    return result

# Optimal: O(n²) time, O(1) space
def three_sum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    result: list[list[int]] = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        left, right = i + 1, len(nums) - 1
        while left < right:
            total = nums[i] + nums[left] + nums[right]
            if total == 0:
                result.append([nums[i], nums[left], nums[right]])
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
```

---

### 7. Container With Most Water

Find two lines that form container holding most water.

```python
# Brute Force: O(n²) time
def max_area_brute(height: list[int]) -> int:
    max_water = 0
    for i in range(len(height)):
        for j in range(i + 1, len(height)):
            water = min(height[i], height[j]) * (j - i)
            max_water = max(max_water, water)
    return max_water

# Optimal: O(n) time, O(1) space
def max_area(height: list[int]) -> int:
    left, right = 0, len(height) - 1
    max_water = 0
    while left < right:
        water = min(height[left], height[right]) * (right - left)
        max_water = max(max_water, water)
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    return max_water
```

---

### 8. Sort Colors

Sort array of 0s, 1s, and 2s in-place.

```python
# Brute Force: O(n) time, O(1) space
def sort_colors_brute(nums: list[int]) -> None:
    count = [0, 0, 0]
    for num in nums:
        count[num] += 1
    index = 0
    for color in range(3):
        for _ in range(count[color]):
            nums[index] = color
            index += 1

# Optimal (Dutch National Flag): O(n) time, O(1) space
def sort_colors(nums: list[int]) -> None:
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

---

### 9. Product of Array Except Self

Return array where each element is product of all other elements.

```python
# Brute Force: O(n²) time
def product_except_self_brute(nums: list[int]) -> list[int]:
    n = len(nums)
    result = [0] * n
    for i in range(n):
        product = 1
        for j in range(n):
            if i != j:
                product *= nums[j]
        result[i] = product
    return result

# Optimal: O(n) time, O(1) space
def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    result = [1] * n
    left_product = 1
    for i in range(n):
        result[i] = left_product
        left_product *= nums[i]
    right_product = 1
    for i in range(n - 1, -1, -1):
        result[i] *= right_product
        right_product *= nums[i]
    return result
```

---

### 10. Subarray Sum Equals K

Count subarrays with sum equal to k.

```python
# Brute Force: O(n²) time
def subarray_sum_brute(arr: list[int], k: int) -> int:
    count = 0
    for i in range(len(arr)):
        current_sum = 0
        for j in range(i, len(arr)):
            current_sum += arr[j]
            if current_sum == k:
                count += 1
    return count

# Optimal: O(n) time, O(n) space
def subarray_sum(arr: list[int], k: int) -> int:
    count = 0
    prefix_sum = 0
    prefix_count: dict[int, int] = {0: 1}
    for num in arr:
        prefix_sum += num
        if prefix_sum - k in prefix_count:
            count += prefix_count[prefix_sum - k]
        prefix_count[prefix_sum] = prefix_count.get(prefix_sum, 0) + 1
    return count
```

---

## Hard Problems

### 11. Trapping Rain Water

Calculate water trapped after rain.

```python
# Brute Force: O(n²) time
def trap_brute(height: list[int]) -> int:
    water = 0
    for i in range(len(height)):
        left_max = max(height[:i + 1])
        right_max = max(height[i:])
        water += min(left_max, right_max) - height[i]
    return water

# Optimal: O(n) time, O(1) space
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

### 12. Median of Two Sorted Arrays

Find median of two sorted arrays in O(log(m+n)).

```python
# Brute Force: O(m+n) time
def find_median_brute(nums1: list[int], nums2: list[int]) -> float:
    merged = sorted(nums1 + nums2)
    n = len(merged)
    if n % 2 == 1:
        return merged[n // 2]
    return (merged[n // 2 - 1] + merged[n // 2]) / 2

# Optimal: O(log(min(m,n))) time
def find_median_sorted_arrays(nums1: list[int], nums2: list[int]) -> float:
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    
    m, n = len(nums1), len(nums2)
    low, high = 0, m
    
    while low <= high:
        i = (low + high) // 2
        j = (m + n + 1) // 2 - i
        
        max_left_1 = float('-inf') if i == 0 else nums1[i - 1]
        min_right_1 = float('inf') if i == m else nums1[i]
        max_left_2 = float('-inf') if j == 0 else nums2[j - 1]
        min_right_2 = float('inf') if j == n else nums2[j]
        
        if max_left_1 <= min_right_2 and max_left_2 <= min_right_1:
            if (m + n) % 2 == 1:
                return max(max_left_1, max_left_2)
            return (max(max_left_1, max_left_2) + min(min_right_1, min_right_2)) / 2
        elif max_left_1 > min_right_2:
            high = i - 1
        else:
            low = i + 1
    
    raise ValueError("Input arrays are not sorted")
```

---

### 13. Sliding Window Maximum

Find maximum in each sliding window of size k.

```python
# Brute Force: O(n*k) time
def max_sliding_window_brute(nums: list[int], k: int) -> list[int]:
    result: list[int] = []
    for i in range(len(nums) - k + 1):
        result.append(max(nums[i:i + k]))
    return result

# Optimal: O(n) time using deque
from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq: deque[int] = deque()
    result: list[int] = []
    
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

---

## Complexity Summary

| Problem | Brute Force | Optimal |
|---------|-------------|---------|
| Two Sum | O(n²) | O(n) |
| Buy Sell Stock | O(n²) | O(n) |
| Max Subarray | O(n²) | O(n) |
| Merge Sorted | O((m+n)log(m+n)) | O(m+n) |
| Contains Duplicate | O(n²) | O(n) |
| 3Sum | O(n³) | O(n²) |
| Container Water | O(n²) | O(n) |
| Sort Colors | O(n) | O(n) |
| Product Except Self | O(n²) | O(n) |
| Subarray Sum K | O(n²) | O(n) |
| Rain Water | O(n²) | O(n) |
| Median Sorted | O(m+n) | O(log(min(m,n))) |
| Sliding Window Max | O(n*k) | O(n) |

---

*Next: [Two-Pointers.md](./Two-Pointers.md) - Back to Techniques*
