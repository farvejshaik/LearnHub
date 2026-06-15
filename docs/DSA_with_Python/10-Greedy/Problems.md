# Greedy Algorithms: Practice Problems

> Solve 9 problems from Easy to Hard to master greedy strategies.

**Phase:** 4 - Algorithms | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Theory.md) | [Next](../11-Dynamic-Programming/README.md)

---

## Table of Contents

1. [Easy Problems](#easy-problems)
   - [Maximum Units on a Truck](#1-maximum-units-on-a-truck)
   - [Lemonade Change](#2-lemonade-change)
   - [Maximum Odd Binary Number](#3-maximum-odd-binary-number)
2. [Medium Problems](#medium-problems)
   - [Jump Game](#4-jump-game)
   - [Gas Station](#5-gas-station)
   - [Partition Labels](#6-partition-labels)
   - [Non-overlapping Intervals](#7-non-overlapping-intervals)
3. [Hard Problems](#hard-problems)
   - [Course Schedule III](#8-course-schedule-iii)
   - [Minimum Cost to Hire K Workers](#9-minimum-cost-to-hire-k-workers)

---

## Easy Problems

### 1. Maximum Units on a Truck

**Difficulty:** Easy | **LeetCode:** 1710

> Maximize the number of units loaded onto a truck with limited box capacity.

```python
def maximum_units(box_types: list[list[int]], truck_size: int) -> int:
    """
    Maximize units loaded on truck.
    
    Args:
        box_types: List of [numberOfBoxes, numberOfUnitsPerBox]
        truck_size: Maximum number of boxes
    
    Returns:
        Maximum units that can be loaded
    
    Time: O(n log n)
    Space: O(1)
    """
    # Greedy: Take boxes with most units first
    box_types.sort(key=lambda x: x[1], reverse=True)
    
    total_units = 0
    boxes_used = 0
    
    for num_boxes, units_per_box in box_types:
        if boxes_used + num_boxes <= truck_size:
            # Take all boxes of this type
            total_units += num_boxes * units_per_box
            boxes_used += num_boxes
        else:
            # Take remaining capacity
            remaining = truck_size - boxes_used
            total_units += remaining * units_per_box
            break
    
    return total_units


# Test
print(maximum_units([[1,3],[2,2],[3,1]], 4))  # Output: 8
print(maximum_units([[5,10],[2,5],[4,7],[3,9]], 10))  # Output: 91
```

**Why Greedy Works:** Always take the box with highest unit value first.

---

### 2. Lemonade Change

**Difficulty:** Easy | **LeetCode:** 860

> Determine if you can provide correct change to all customers.

```python
def lemonade_change(bills: list[int]) -> bool:
    """
    Check if change can be provided for all customers.
    
    Args:
        bills: List of bill denominations (5, 10, or 20)
    
    Returns:
        True if all customers can be served
    
    Time: O(n)
    Space: O(1)
    """
    five = 0
    ten = 0
    
    for bill in bills:
        if bill == 5:
            five += 1
        elif bill == 10:
            if five == 0:
                return False
            five -= 1
            ten += 1
        else:  # bill == 20
            if ten > 0 and five > 0:
                ten -= 1
                five -= 1
            elif five >= 3:
                five -= 3
            else:
                return False
    
    return True


# Test
print(lemonade_change([5,5,5,10,20]))  # Output: True
print(lemonade_change([5,5,10,10,20]))  # Output: False
```

**Why Greedy Works:** Always give change using largest bills first to preserve smaller bills for future changes.

---

### 3. Maximum Odd Binary Number

**Difficulty:** Easy | **LeetCode:** 2864

> Find the maximum odd binary number with the same number of 1s.

```python
def maximum_odd_binary_number(s: str) -> str:
    """
    Create maximum odd binary number.
    
    Args:
        s: Binary string
    
    Returns:
        Maximum odd binary number with same 1s count
    
    Time: O(n)
    Space: O(n)
    """
    ones = s.count('1')
    zeros = len(s) - ones
    
    # For maximum: put all 1s at start except last one
    # Last bit must be 1 for odd
    return '1' * (ones - 1) + '0' * zeros + '1'


# Test
print(maximum_odd_binary_number("0101"))  # Output: "1001"
print(maximum_odd_binary_number("10"))  # Output: "01"
```

**Why Greedy Works:** Place 1s at higher positions for maximum value, ensure last bit is 1 for odd.

---

## Medium Problems

### 4. Jump Game

**Difficulty:** Medium | **LeetCode:** 55

> Determine if you can reach the last index.

```python
def can_jump(nums: list[int]) -> bool:
    """
    Check if last index is reachable.
    
    Args:
        nums: Maximum jump length at each position
    
    Returns:
        True if last index is reachable
    
    Time: O(n)
    Space: O(1)
    """
    max_reach = 0
    
    for i, jump in enumerate(nums):
        if i > max_reach:
            return False
        max_reach = max(max_reach, i + jump)
    
    return True


# Test
print(can_jump([2,3,1,1,4]))  # Output: True
print(can_jump([3,2,1,0,4]))  # Output: False
```

**Why Greedy Works:** Keep track of the farthest reachable index. If current index exceeds this, we're stuck.

---

### 5. Gas Station

**Difficulty:** Medium | **LeetCode:** 134

> Find the starting gas station to complete a circular tour.

```python
def can_complete_circuit(gas: list[int], cost: list[int]) -> int:
    """
    Find starting gas station for circular tour.
    
    Args:
        gas: Gas available at each station
        cost: Gas needed to travel to next station
    
    Returns:
        Starting station index, or -1 if impossible
    
    Time: O(n)
    Space: O(1)
    """
    total_surplus = 0
    current_surplus = 0
    start = 0
    
    for i in range(len(gas)):
        diff = gas[i] - cost[i]
        total_surplus += diff
        current_surplus += diff
        
        if current_surplus < 0:
            current_surplus = 0
            start = i + 1
    
    return start if total_surplus >= 0 else -1


# Test
print(can_complete_circuit([1,2,3,4,5], [3,4,5,1,2]))  # Output: 3
print(can_complete_circuit([2,3,4], [3,4,3]))  # Output: -1
```

**Why Greedy Works:** If total gas >= total cost, a solution exists. Reset start when tank goes negative.

---

### 6. Partition Labels

**Difficulty:** Medium | **LeetCode:** 763

> Partition string into maximum number of parts where each letter appears in only one part.

```python
def partition_labels(s: str) -> list[int]:
    """
    Partition string into maximum parts.
    
    Args:
        s: Input string
    
    Returns:
        List of partition lengths
    
    Time: O(n)
    Space: O(1)
    """
    # Find last occurrence of each character
    last_occurrence = {char: i for i, char in enumerate(s)}
    
    partitions = []
    start = 0
    end = 0
    
    for i, char in enumerate(s):
        end = max(end, last_occurrence[char])
        
        if i == end:
            partitions.append(end - start + 1)
            start = i + 1
    
    return partitions


# Test
print(partition_labels("ababcbacadefegdehijhklij"))  # Output: [9,7,8]
```

**Why Greedy Works:** Extend partition until we've seen all characters in current part.

---

### 7. Non-overlapping Intervals

**Difficulty:** Medium | **LeetCode:** 435

> Find minimum number of intervals to remove to make rest non-overlapping.

```python
def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    """
    Find minimum removals for non-overlapping intervals.
    
    Args:
        intervals: List of [start, end] pairs
    
    Returns:
        Minimum number of removals
    
    Time: O(n log n)
    Space: O(1)
    """
    if not intervals:
        return 0
    
    # Sort by end time
    intervals.sort(key=lambda x: x[1])
    
    end = intervals[0][1]
    count = 0  # count of non-overlapping intervals
    
    for start, finish in intervals[1:]:
        if start >= end:
            # No overlap, keep this interval
            count += 1
            end = finish
        # else: overlap, remove this interval (count doesn't increase)
    
    return len(intervals) - count - 1


# Test
print(erase_overlap_intervals([[1,2],[2,3],[3,4],[1,3]]))  # Output: 1
print(erase_overlap_intervals([[1,2],[1,2],[1,2]]))  # Output: 2
```

**Why Greedy Works:** Keep intervals with earliest end times to maximize remaining slots.

---

## Hard Problems

### 8. Course Schedule III

**Difficulty:** Hard | **LeetCode:** 630

> Find maximum number of courses that can be taken.

```python
import heapq

def schedule_course(courses: list[list[int]]) -> int:
    """
    Find maximum courses that can be scheduled.
    
    Args:
        courses: List of [duration, lastDay]
    
    Returns:
        Maximum number of courses
    
    Time: O(n log n)
    Space: O(n)
    """
    # Sort by end day
    courses.sort(key=lambda x: x[1])
    
    # Max heap of durations (use negative for min-heap)
    max_heap = []
    total_time = 0
    
    for duration, last_day in courses:
        if total_time + duration <= last_day:
            # Can take this course
            heapq.heappush(max_heap, -duration)
            total_time += duration
        elif max_heap and -max_heap[0] > duration:
            # Replace longest course with current one
            total_time += duration + heapq.heappop(max_heap)
            heapq.heappush(max_heap, -duration)
    
    return len(max_heap)


# Test
print(schedule_course([[100,200],[200,1300],[1000,1250],[2000,3200]]))  # Output: 3
print(schedule_course([[1,2]]))  # Output: 1
```

**Why Greedy Works:** Always try to take course. If over time, replace longest course taken with current one.

---

### 9. Minimum Cost to Hire K Workers

**Difficulty:** Hard | **LeetCode:** 857

> Find minimum cost to hire exactly k workers.

```python
import heapq

def mincost_to_hire_workers(
    quality: list[int], 
    wage: list[int], 
    k: int
) -> float:
    """
    Find minimum cost to hire k workers.
    
    Args:
        quality: List of worker qualities
        wage: List of minimum wages
        k: Number of workers to hire
    
    Returns:
        Minimum cost (float)
    
    Time: O(n² log n)
    Space: O(n)
    """
    import sys
    
    n = len(quality)
    
    # Sort by wage-to-quality ratio
    workers = sorted(zip(quality, wage), key=lambda x: x[1] / x[0])
    
    min_cost = float('inf')
    total_quality = 0
    max_heap = []  # Max heap of qualities (negative for min-heap)
    
    for q, w in workers:
        # Add current worker
        heapq.heappush(max_heap, -q)
        total_quality += q
        
        # If we have k workers
        if len(max_heap) == k:
            # Calculate cost using current ratio
            cost = total_quality * (w / q)
            min_cost = min(min_cost, cost)
            
            # Remove worker with highest quality
            total_quality += heapq.heappop(max_heap)
    
    return min_cost


# Test
print(mincost_to_hire_workers([10,20,5], [70,50,30], 2))  # Output: 105.0
print(mincost_to_hire_workers([3,1,10,10,1], [4,8,2,2,7], 3))  # Output: 30.66667
```

**Why Greedy Works:** For each ratio, pick k workers with smallest total quality.

---

## Problem Summary

| # | Problem | Difficulty | Time | Space | Key Idea |
|---|---------|------------|------|-------|----------|
| 1 | Maximum Units on Truck | Easy | O(n log n) | O(1) | Sort by units, take greedily |
| 2 | Lemonade Change | Easy | O(n) | O(1) | Give change with largest bills |
| 3 | Maximum Odd Binary | Easy | O(n) | O(n) | 1s at start, last bit = 1 |
| 4 | Jump Game | Medium | O(n) | O(1) | Track max reachable |
| 5 | Gas Station | Medium | O(n) | O(1) | Reset when tank negative |
| 6 | Partition Labels | Medium | O(n) | O(1) | Extend until last occurrence |
| 7 | Non-overlapping Intervals | Medium | O(n log n) | O(1) | Keep earliest end times |
| 8 | Course Schedule III | Hard | O(n log n) | O(n) | Replace longest if needed |
| 9 | Min Cost K Workers | Hard | O(n² log n) | O(n) | Fix ratio, minimize quality |

---

## Greedy Problem Checklist

Before solving, ask:

1. [ ] Can I define a greedy criterion?
2. [ ] Does greedy choice property hold?
3. [ ] Can I prove with exchange argument?
4. [ ] Are there overlapping subproblems? (If yes → DP)
5. [ ] What are the edge cases?

---

## Next Steps

Ready for Dynamic Programming? Start with [11-Dynamic-Programming/README.md](../11-Dynamic-Programming/README.md).

---

*Total estimated time: 1 hour*
