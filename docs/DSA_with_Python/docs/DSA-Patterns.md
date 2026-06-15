# DSA Patterns — Complete Reference

> 12 fundamental patterns that solve the vast majority of DSA problems. Master these patterns and you can solve almost any coding interview question.

---

## Table of Contents

1. [Two Pointers](#1-two-pointers)
2. [Sliding Window](#2-sliding-window)
3. [Prefix Sum](#3-prefix-sum)
4. [Binary Search Pattern](#4-binary-search-pattern)
5. [Fast & Slow Pointer](#5-fast--slow-pointer)
6. [Merge Intervals](#6-merge-intervals)
7. [Heap Pattern](#7-heap-pattern)
8. [Graph Traversal Pattern](#8-graph-traversal-pattern)
9. [DP Patterns](#9-dp-patterns)
10. [Backtracking Pattern](#10-backtracking-pattern)
11. [Monotonic Stack](#11-monotonic-stack)
12. [Greedy Pattern](#12-greedy-pattern)

---

## 1. Two Pointers

### Definition

Two pointers is a technique where two indices traverse a data structure (usually an array) from different directions or at different speeds, meeting certain conditions to solve a problem in linear time.

### When to Use

- Input is sorted (or can be sorted)
- Finding a pair with a specific sum/difference
- Reversing or comparing elements from both ends
- Removing duplicates from sorted arrays
- Problems involving palindromes

### Template

```python
def two_pointers(arr, target):
    left, right = 0, len(arr) - 1
    result = []

    while left < right:
        current_sum = arr[left] + arr[right]

        if current_sum == target:
            result.append([arr[left], arr[right]])
            left += 1
            right -= 1
            # Skip duplicates if needed
            while left < right and arr[left] == arr[left - 1]:
                left += 1
            while left < right and arr[right] == arr[right + 1]:
                right -= 1
        elif current_sum < target:
            left += 1
        else:
            right -= 1

    return result
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Two Sum II** (LC 167) | Find two numbers in sorted array that sum to target |
| 2 | **Valid Palindrome** (LC 125) | Check if string reads same forward and backward |
| 3 | **3Sum** (LC 15) | Find all unique triplets that sum to zero |
| 4 | **Container With Most Water** (LC 11) | Find two lines that together with x-axis form container holding most water |

### ASCII Diagram

```
Array: [1, 2, 3, 4, 6]    Target: 6

Step 1:  [1, 2, 3, 4, 6]   left=0, right=4 → 1+6=7 > 6 → right--
          ^           ^

Step 2:  [1, 2, 3, 4, 6]   left=0, right=3 → 1+4=5 < 6 → left++
          ^       ^

Step 3:  [1, 2, 3, 4, 6]   left=1, right=3 → 2+4=6 ✓ FOUND!
            ^   ^
```

### Complexity

- **Time:** O(n) — single pass with two pointers
- **Space:** O(1) — no extra space (excluding result)

---

## 2. Sliding Window

### Definition

Sliding window maintains a subset of elements as a "window" that expands or contracts over the data structure, allowing efficient computation over contiguous subarrays or substrings.

### When to Use

- Contiguous subarray/substring problems
- Fixed-size window problems
- Variable-size window with constraint (max length, minimum window)
- Maximum/minimum sum/average of subarrays

### Template — Fixed Window

```python
def fixed_window(arr, k):
    window_sum = sum(arr[:k])
    max_sum = window_sum

    for i in range(k, len(arr)):
        window_sum += arr[i] - arr[i - k]
        max_sum = max(max_sum, window_sum)

    return max_sum
```

### Template — Variable Window

```python
def variable_window(arr, target):
    left = 0
    window_sum = 0
    min_length = float('inf')

    for right in range(len(arr)):
        window_sum += arr[right]

        while window_sum >= target:
            min_length = min(min_length, right - left + 1)
            window_sum -= arr[left]
            left += 1

    return min_length if min_length != float('inf') else 0
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Maximum Average Subarray I** (LC 643) | Find max average of subarray of size k |
| 2 | **Longest Substring Without Repeating Characters** (LC 3) | Longest substring with all unique chars |
| 3 | **Minimum Window Substring** (LC 76) | Smallest window containing all chars of target |
| 4 | **Sliding Window Maximum** (LC 239) | Maximum in each window of size k |

### ASCII Diagram

```
String: "abcabcbb"    Find: Longest substring without repeating chars

Window: [a] b c a b c b b    → window="a", length=1
         ^

Window: [a b] c a b c b b    → window="ab", length=2
         ^ ^

Window: [a b c] a b c b b    → window="abc", length=3
         ^ ^ ^

Window: a [b c a] b c b b    → 'a' repeats, shrink from left
           ^ ^ ^

Window: a b [c a b] c b b    → 'c' repeats, shrink from left
             ^ ^ ^

Window: a b c [a b c] b b    → 'b' repeats, shrink from left
               ^ ^ ^

Window: a b c a [b c b] b    → 'b' repeats, shrink from left
                   ^ ^ ^

Window: a b c a b [c b] b    → window="cb", length=2
                     ^ ^

Max length found = 3 ("abc")
```

### Complexity

- **Time:** O(n) — each element is visited at most twice (once by right, once by left)
- **Space:** O(k) — where k is the window size (or O(min(n, charset size)) for character windows)

---

## 3. Prefix Sum

### Definition

Prefix sum precomputes cumulative sums so that the sum of any subarray [i, j] can be computed in O(1) time using the formula: `sum[i:j] = prefix[j+1] - prefix[i]`.

### When to Use

- Range sum queries on static arrays
- Subarray sum equals k
- Finding equilibrium points
- 2D range sum queries
- Reducing nested loop problems

### Template

```python
def prefix_sum(arr):
    n = len(arr)
    prefix = [0] * (n + 1)

    for i in range(n):
        prefix[i + 1] = prefix[i] + arr[i]

    # Range sum query [left, right] inclusive
    def range_sum(left, right):
        return prefix[right + 1] - prefix[left]

    return prefix, range_sum
```

### Template — Subarray Sum Equals K

```python
def subarray_sum_k(arr, k):
    count = 0
    prefix_sum = 0
    seen = {0: 1}  # hash_map: prefix_sum -> frequency

    for num in arr:
        prefix_sum += num
        if prefix_sum - k in seen:
            count += seen[prefix_sum - k]
        seen[prefix_sum] = seen.get(prefix_sum, 0) + 1

    return count
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Range Sum Query - Immutable** (LC 303) | Answer range sum queries on array |
| 2 | **Subarray Sum Equals K** (LC 560) | Count subarrays with sum equal to k |
| 3 | **Find Pivot Index** (LC 724) | Find index where left sum equals right sum |
| 4 | **Range Sum Query 2D - Immutable** (LC 304) | Answer 2D range sum queries |

### ASCII Diagram

```
Array:     [2, 4, 6, 8, 10]
Prefix:  [0, 2, 6, 12, 20, 30]
            ↑  ↑  ↑   ↑   ↑
            0  1  2   3   4

Range Sum [1, 3] = prefix[4] - prefix[1] = 20 - 2 = 18
            (4 + 6 + 8 = 18) ✓

Subarray Sum Equals K (k=6):
  prefix_sum:  0  2  6  12  20  30
  seen:       {0:1}
  prefix=2:   check 2-6=-4 in seen? No.  seen={0:1, 2:1}
  prefix=6:   check 6-6=0  in seen? Yes! count=1.  seen={0:1, 2:1, 6:1}
  prefix=12:  check 12-6=6 in seen? Yes! count=2.  seen={0:1, 2:1, 6:1, 12:1}
  prefix=20:  check 20-6=14 in seen? No.  seen={..., 20:1}
  prefix=30:  check 30-6=24 in seen? No.  seen={..., 30:1}
```

### Complexity

- **Time:** O(n) — single pass for prefix computation, O(1) per query
- **Space:** O(n) — for the prefix array

---

## 4. Binary Search Pattern

### Definition

Binary search efficiently finds a target in a sorted or monotonically ordered space by repeatedly dividing the search interval in half. Can be applied beyond just sorted arrays — any problem where you can define a monotonic predicate.

### When to Use

- Sorted arrays
- Finding minimum/maximum value satisfying a condition
- Search space that can be halved
- Finding first/last occurrence
- Peak finding

### Template — Standard

```python
def binary_search(arr, target):
    left, right = 0, len(arr) - 1

    while left <= right:
        mid = left + (right - left) // 2

        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1

    return -1  # not found
```

### Template — Binary Search on Answer

```python
def binary_search_answer(arr, condition):
    left, right = min_possible, max_possible

    while left < right:
        mid = left + (right - left) // 2

        if condition(mid):
            right = mid      # search lower half
        else:
            left = mid + 1   # search upper half

    return left
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Binary Search** (LC 704) | Standard binary search in sorted array |
| 2 | **Search in Rotated Sorted Array** (LC 33) | Binary search in rotated array |
| 3 | **Find Minimum in Rotated Sorted Array** (LC 153) | Find pivot/minimum element |
| 4 | **Capacity To Ship Packages** (LC 1011) | Binary search on answer — minimum capacity |

### ASCII Diagram

```
Sorted Array: [1, 3, 5, 7, 9, 11, 13]    Target: 7

Step 1:  [1, 3, 5, 7, 9, 11, 13]
          L           M           R        mid=7 → 7==7 → FOUND!

Binary Search on Answer (Ship Packages):
  Weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]   D=5 days

  Capacity=10:  [1,2,3,4] | [5] | [6] | [7,8] | [9,10] → 5 days ✓
  Capacity=15:  [1,2,3,4,5] | [6,7] | [8,9] | [10] → 4 days
  Capacity=55:  [all] → 1 day

  Binary search: low=10, high=55 → find minimum capacity
```

### Complexity

- **Time:** O(log n) — search space halved each iteration
- **Space:** O(1) — iterative version

---

## 5. Fast & Slow Pointer

### Definition

Also known as Floyd's Cycle Detection Algorithm. Two pointers move at different speeds through a data structure. The slow pointer moves one step at a time, the fast pointer moves two steps. Their meeting point reveals cycle information or the middle element.

### When to Use

- Cycle detection in linked lists
- Finding the middle of a linked list
- Finding the start of a cycle
- Happy number problem
- Palindrome in linked list

### Template

```python
def has_cycle(head):
    slow = fast = head

    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next

        if slow == fast:
            return True

    return False

def find_cycle_start(head):
    slow = fast = head

    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next

        if slow == fast:
            # Find the start of the cycle
            slow = head
            while slow != fast:
                slow = slow.next
                fast = fast.next
            return slow

    return None
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Linked List Cycle** (LC 141) | Detect if linked list has a cycle |
| 2 | **Linked List Cycle II** (LC 142) | Find the node where cycle begins |
| 3 | **Middle of the Linked List** (LC 876) | Find middle node of linked list |
| 4 | **Happy Number** (LC 202) | Detect cycle in number sequence |

### ASCII Diagram

```
Cycle Detection:

List:  1 → 2 → 3 → 4 → 5
                   ↑       ↓
                   8 ← 7 ← 6

Step 1:  S=1, F=1
Step 2:  S=2, F=3
Step 3:  S=3, F=5
Step 4:  S=4, F=7
Step 5:  S=5, F=3
Step 6:  S=6, F=5
Step 7:  S=7, F=7  → Cycle detected!

Finding cycle start:
  Reset slow to head: S=1, F=7
  Move both one step at a time
  S=2, F=8
  S=3, F=5
  S=4, F=6
  S=5, F=7
  S=6, F=8
  S=7, F=5
  S=8, F=6
  S=3, F=7  → Wait, let me recalculate...

  After meeting at node 7:
  S=head(1), F=7
  S=2, F=8
  S=3, F=5
  S=4, F=6
  S=5, F=7
  S=6, F=8
  S=7, F=5
  S=8, F=6
  S=3, F=7  → Meet at node 3 (cycle start) ✓
```

### Complexity

- **Time:** O(n) — linear traversal
- **Space:** O(1) — only two pointers used

---

## 6. Merge Intervals

### Definition

Merge intervals is a pattern for handling overlapping intervals by sorting them and then merging, inserting, or querying intervals.

### When to Use

- Overlapping intervals
- Insert and merge intervals
- Meeting room problems
- Interval scheduling
- Non-overlapping intervals

### Template

```python
def merge_intervals(intervals):
    if not intervals:
        return []

    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]

    for start, end in intervals[1:]:
        if start <= merged[-1][1]:  # overlapping
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])

    return merged
```

### Template — Insert Interval

```python
def insert_interval(intervals, new_interval):
    result = []
    i = 0
    n = len(intervals)

    # Add all intervals before new_interval
    while i < n and intervals[i][1] < new_interval[0]:
        result.append(intervals[i])
        i += 1

    # Merge overlapping intervals
    while i < n and intervals[i][0] <= new_interval[1]:
        new_interval[0] = min(new_interval[0], intervals[i][0])
        new_interval[1] = max(new_interval[1], intervals[i][1])
        i += 1
    result.append(new_interval)

    # Add remaining intervals
    while i < n:
        result.append(intervals[i])
        i += 1

    return result
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Merge Intervals** (LC 56) | Merge all overlapping intervals |
| 2 | **Insert Interval** (LC 57) | Insert a new interval and merge |
| 3 | **Non-overlapping Intervals** (LC 435) | Minimum removals to make non-overlapping |
| 4 | **Meeting Rooms II** (LC 253) | Minimum meeting rooms needed |

### ASCII Diagram

```
Intervals: [[1,3], [2,6], [8,10], [15,18]]

Sorted:    [[1,3], [2,6], [8,10], [15,18]]
            ^^^^^^^^^^^^
            [1,3] and [2,6] overlap → merge to [1,6]

           [[1,6], [8,10], [15,18]]
                      ^^^^^^^^^^^^
                      [1,6] and [8,10] don't overlap → keep separate

           [[1,6], [8,10], [15,18]]
                               ^^^^^^^^^^^^
                               [8,10] and [15,18] don't overlap

Result: [[1,6], [8,10], [15,18]]

Timeline:
  1   2   3   4   5   6   7   8   9  10  ...  15  16  17  18
  [===================]
      [=========================]
                              [===============]
                                                      [=============]
  [=================================================]
   1          6            8       10           15          18
```

### Complexity

- **Time:** O(n log n) — sorting dominates
- **Space:** O(n) — for the result array

---

## 7. Heap Pattern

### Definition

Heap (priority queue) pattern uses a heap data structure to efficiently track the K-th element, find median, or schedule tasks by priority. Python's `heapq` module provides min-heap operations.

### When to Use

- Top-K or K-th smallest/largest element
- Finding median in a stream
- Task scheduling with priorities
- Merge K sorted arrays/lists
- Closest points to origin

### Template — Top-K

```python
import heapq

def top_k(arr, k):
    # Min-heap of size k
    heap = []

    for num in arr:
        heapq.heappush(heap, num)
        if len(heap) > k:
            heapq.heappop(heap)

    return sorted(heap, reverse=True)
```

### Template — Median of Stream

```python
import heapq

class MedianFinder:
    def __init__(self):
        self.max_heap = []  # lower half (negate values for max-heap)
        self.min_heap = []  # upper half

    def add_num(self, num):
        heapq.heappush(self.max_heap, -num)
        heapq.heappush(self.min_heap, -heapq.heappop(self.max_heap))

        if len(self.min_heap) > len(self.max_heap):
            heapq.heappush(self.max_heap, -heapq.heappop(self.min_heap))

    def find_median(self):
        if len(self.max_heap) > len(self.min_heap):
            return -self.max_heap[0]
        return (-self.max_heap[0] + self.min_heap[0]) / 2
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Kth Largest Element** (LC 215) | Find Kth largest in unsorted array |
| 2 | **Find Median from Data Stream** (LC 295) | Online median calculation |
| 3 | **Merge K Sorted Lists** (LC 23) | Merge K sorted linked lists |
| 4 | **Top K Frequent Elements** (LC 347) | K most frequent elements |

### ASCII Diagram

```
Top-K (K=3) for [3, 1, 5, 12, 2, 11]:

Heap operations (maintain min-heap of size 3):

Push 3:  [3]
Push 1:  [1, 3]           → size=2, no pop
Push 5:  [1, 3, 5]        → size=3, no pop
Push 12: [1, 3, 5, 12]    → size=4>3, pop min(1) → [3, 5, 12]
Push 2:  [2, 3, 5, 12]    → size=4>3, pop min(2) → [3, 5, 12]
Push 11: [3, 5, 11, 12]   → size=4>3, pop min(3) → [5, 11, 12]

Result: [5, 11, 12] (top 3 largest)

Median of Stream:
  Add 1:   max=[-1]           min=[]         → median=1
  Add 2:   max=[-1]           min=[2]        → median=1.5
  Add 3:   max=[-2, -1]       min=[3]        → median=2
  Add 4:   max=[-2, -1]       min=[3, 4]     → median=2.5
  Add 5:   max=[-3, -2, -1]   min=[4, 5]     → median=3
```

### Complexity

- **Time:** O(n log k) — for top-K with heap of size k
- **Space:** O(k) — heap size

---

## 8. Graph Traversal Pattern

### Definition

Graph traversal uses BFS (level-by-level) or DFS (depth-first) to explore all nodes and edges in a graph. BFS finds shortest paths in unweighted graphs; DFS explores all paths and is useful for connectivity, cycles, and pathfinding.

### When to Use

- Shortest path in unweighted graph → BFS
- Detecting cycles → DFS
- Connected components → DFS/BFS
- Topological sort → DFS/BFS
- Level-order traversal → BFS
- Word ladder / transformation → BFS

### Template — BFS

```python
from collections import deque

def bfs(graph, start):
    visited = set([start])
    queue = deque([start])
    result = []

    while queue:
        node = queue.popleft()
        result.append(node)

        for neighbor in graph[node]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)

    return result
```

### Template — DFS (Iterative)

```python
def dfs_iterative(graph, start):
    visited = set()
    stack = [start]
    result = []

    while stack:
        node = stack.pop()

        if node in visited:
            continue

        visited.add(node)
        result.append(node)

        for neighbor in graph[node]:
            if neighbor not in visited:
                stack.append(neighbor)

    return result
```

### Template — DFS (Recursive)

```python
def dfs_recursive(graph, node, visited=None):
    if visited is None:
        visited = set()

    visited.add(node)
    result = [node]

    for neighbor in graph[node]:
        if neighbor not in visited:
            result.extend(dfs_recursive(graph, neighbor, visited))

    return result
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Number of Islands** (LC 200) | Count connected components in grid |
| 2 | **Course Schedule** (LC 207) | Detect cycle in directed graph |
| 3 | **Word Ladder** (LC 127) | Shortest transformation sequence |
| 4 | **Clone Graph** (LC 133) | Deep copy a graph |

### ASCII Diagram

```
BFS on Graph:
    A --- B
    |     |
    C --- D --- E

Adjacency List:
  A: [B, C]
  B: [A, D]
  C: [A, D]
  D: [B, C, E]
  E: [D]

BFS from A:
  Queue: [A]        Visited: {A}         Result: []
  Queue: [B, C]     Visited: {A,B,C}     Result: [A]
  Queue: [C, D]     Visited: {A,B,C}     Result: [A, B]
  Queue: [D]        Visited: {A,B,C,D}   Result: [A, B, C]
  Queue: [E]        Visited: {A,B,C,D,E} Result: [A, B, C, D]
  Queue: []         Result: [A, B, C, D, E]

DFS from A:
  Stack: [A]        Visited: {A}         Result: [A]
  Stack: [C, B]     Visited: {A,C}       Result: [A, C]
  Stack: [C, D]     Visited: {A,C,D}     Result: [A, C, D]
  Stack: [C, E, B]  Visited: {A,C,D,E}   Result: [A, C, D, E]
  Stack: [C, B]     (B not visited)      Result: [A, C, D, E, B]
```

### Complexity

- **Time:** O(V + E) — V = vertices, E = edges
- **Space:** O(V) — for visited set and queue/stack

---

## 9. DP Patterns

### 9.1 Knapsack Pattern

#### Definition

The Knapsack pattern solves optimization problems where you select items with weights and values to maximize value within a capacity constraint. Variants include 0/1 Knapsack (each item once), Unbounded Knapsack (unlimited items), and Subset Sum.

#### When to Use

- Items with weight/value pairs
- "Can you achieve target with subset?"
- Coin change / minimum coins
- Partition equal subset sum

#### Template — 0/1 Knapsack

```python
def knapsack_01(weights, values, capacity):
    n = len(weights)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        for w in range(capacity + 1):
            dp[i][w] = dp[i - 1][w]  # don't take item i
            if weights[i - 1] <= w:
                dp[i][w] = max(dp[i][w],
                               dp[i - 1][w - weights[i - 1]] + values[i - 1])

    return dp[n][capacity]
```

#### Template — Space Optimized

```python
def knapsack_01_optimized(weights, values, capacity):
    dp = [0] * (capacity + 1)

    for i in range(len(weights)):
        for w in range(capacity, weights[i] - 1, -1):  # reverse!
            dp[w] = max(dp[w], dp[w - weights[i]] + values[i])

    return dp[capacity]
```

#### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **0/1 Knapsack** (Classic) | Maximize value with weight constraint |
| 2 | **Partition Equal Subset Sum** (LC 416) | Can array be partitioned into two equal sums |
| 3 | **Coin Change** (LC 322) | Minimum coins to make amount |
| 4 | **Target Sum** (LC 494) | Count ways to assign +/- signs to reach target |

---

### 9.2 LCS / LIS Pattern

#### Definition

Longest Common Subsequence (LCS) and Longest Increasing Subsequence (LIS) patterns solve problems involving finding optimal subsequences. LCS finds common elements between two sequences; LIS finds the longest strictly increasing subsequence.

#### When to Use

- Comparing two sequences
- Finding longest increasing/decreasing subsequence
- Edit distance problems
- Common substring/subsequence problems

#### Template — LCS

```python
def lcs(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])

    return dp[m][n]
```

#### Template — LIS (Binary Search)

```python
import bisect

def lis(nums):
    tails = []

    for num in nums:
        pos = bisect.bisect_left(tails, num)
        if pos == len(tails):
            tails.append(num)
        else:
            tails[pos] = num

    return len(tails)
```

#### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Longest Common Subsequence** (LC 1143) | Find LCS of two strings |
| 2 | **Longest Increasing Subsequence** (LC 300) | Find length of LIS |
| 3 | **Edit Distance** (LC 72) | Minimum operations to convert one string to another |
| 4 | **Maximum Length of Repeated Subarray** (LC 718) | Longest common substring |

---

### 9.3 Grid DP Pattern

#### Definition

Grid DP solves problems on a 2D grid where you move from one cell to another (usually right/down), computing optimal paths, counting paths, or finding minimum/maximum values along paths.

#### When to Use

- Unique paths in a grid
- Minimum path sum
- Grid-based obstacle problems
- 2D maze problems

#### Template — Unique Paths

```python
def unique_paths(m, n):
    dp = [[1] * n for _ in range(m)]

    for i in range(1, m):
        for j in range(1, n):
            dp[i][j] = dp[i - 1][j] + dp[i][j - 1]

    return dp[m - 1][n - 1]
```

#### Template — Minimum Path Sum

```python
def min_path_sum(grid):
    m, n = len(grid), len(grid[0])

    for i in range(m):
        for j in range(n):
            if i == 0 and j == 0:
                continue
            elif i == 0:
                grid[i][j] += grid[i][j - 1]
            elif j == 0:
                grid[i][j] += grid[i - 1][j]
            else:
                grid[i][j] += min(grid[i - 1][j], grid[i][j - 1])

    return grid[m - 1][n - 1]
```

#### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Unique Paths** (LC 62) | Count paths from top-left to bottom-right |
| 2 | **Minimum Path Sum** (LC 64) | Find path with minimum sum |
| 3 | **Unique Paths II** (LC 63) | Count paths with obstacles |
| 4 | **Maximal Square** (LC 221) | Largest square of 1s in binary matrix |

#### ASCII Diagram — Grid DP

```
Grid DP: Unique Paths (3x3 grid)

  [1] [1] [1]
  [1] [2] [3]
  [1] [3] [6]

  Each cell = paths from above + paths from left
  dp[2][2] = 6 unique paths

  Grid:
  S → → ↓   S → ↓ →   S → ↓ ↓
  ↓ → → ↓   ↓ → ↓ →   ↓ → ↓ ↓
  ↓ ↓ → E   ↓ ↓ → E   ↓ ↓ ↓ E

  Total: 6 paths ✓
```

#### Complexity (Grid DP)

- **Time:** O(m * n) — fill each cell once
- **Space:** O(m * n) or O(n) with space optimization

---

## 10. Backtracking Pattern

### Definition

Backtracking is a systematic exploration of all possible solutions by building candidates incrementally and abandoning a candidate ("backtracking") as soon as it's determined to be invalid. It's a depth-first search on a state space tree.

### When to Use

- Finding all combinations/permutations
- Constraint satisfaction problems
- N-Queens, Sudoku solver
- Generating subsets
- Word search in grid

### Template

```python
def backtrack(candidates, path, result, start):
    if is_solution(path):
        result.append(path[:])  # copy
        return

    for i in range(start, len(candidates)):
        # Skip duplicates
        if i > start and candidates[i] == candidates[i - 1]:
            continue

        # Choose
        path.append(candidates[i])

        # Explore
        backtrack(candidates, path, result, i + 1)

        # Unchoose (backtrack)
        path.pop()
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Subsets** (LC 78) | Generate all subsets of a set |
| 2 | **Permutations** (LC 46) | Generate all permutations |
| 3 | **Combination Sum** (LC 39) | Find combinations that sum to target |
| 4 | **N-Queens** (LC 51) | Place N queens on N×N board |

### ASCII Diagram

```
Subsets of [1, 2, 3]:

                         []
                    /     |     \
                  [1]    [2]    [3]
                 /  \     |      |
              [1,2] [1,3] [2,3]
               /
           [1,2,3]

State Space Tree:

  Start → Include 1 → Include 2 → Include 3 → [1,2,3] ✓
                     → Exclude 3 → [1,2] ✓
            Exclude 2 → Include 3 → [1,3] ✓
                     → Exclude 3 → [1] ✓
  Exclude 1 → Include 2 → Include 3 → [2,3] ✓
                     → Exclude 3 → [2] ✓
            Exclude 2 → Include 3 → [3] ✓
                     → Exclude 3 → [] ✓
```

### Complexity

- **Time:** O(2^n) for subsets, O(n!) for permutations
- **Space:** O(n) — recursion depth

---

## 11. Monotonic Stack

### Definition

A monotonic stack maintains elements in either increasing or decreasing order. It's used to find the next greater or smaller element for each position in O(n) time.

### When to Use

- Next greater/smaller element
- Daily temperatures
- Stock span problem
- Trapping rain water
- Histogram problems

### Template — Next Greater Element

```python
def next_greater_element(arr):
    n = len(arr)
    result = [-1] * n
    stack = []  # stores indices, maintains decreasing order

    for i in range(n):
        while stack and arr[i] > arr[stack[-1]]:
            idx = stack.pop()
            result[idx] = arr[i]
        stack.append(i)

    return result
```

### Template — Next Smaller Element

```python
def next_smaller_element(arr):
    n = len(arr)
    result = [-1] * n
    stack = []  # stores indices, maintains increasing order

    for i in range(n):
        while stack and arr[i] < arr[stack[-1]]:
            idx = stack.pop()
            result[idx] = arr[i]
        stack.append(i)

    return result
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Next Greater Element I** (LC 496) | Find next greater for each element |
| 2 | **Daily Temperatures** (LC 739) | Days until warmer temperature |
| 3 | **Trapping Rain Water** (LC 42) | Calculate trapped rain water |
| 4 | **Largest Rectangle in Histogram** (LC 84) | Largest rectangle area in histogram |

### ASCII Diagram

```
Next Greater Element: [2, 1, 2, 4, 3]

Stack operations:

i=0, arr[0]=2: stack=[0]
i=1, arr[1]=1: stack=[0,1] (1<2, no pop)
i=2, arr[2]=2: 2>arr[1]=1 → pop 1, result[1]=2
                2>arr[0]=2? No (equal). stack=[0,2]
i=3, arr[3]=4: 4>arr[2]=2 → pop 2, result[2]=4
                4>arr[0]=2 → pop 0, result[0]=4
                stack=[3]
i=4, arr[4]=3: 3<arr[3]=4, stack=[3,4]

Remaining in stack: result[3]=-1, result[4]=-1

Result: [4, 2, 4, -1, -1]

Visual:
  arr:    2   1   2   4   3
  result: 4   2   4  -1  -1
          ↑   ↑   ↑
          |   |   └── next greater of 2 is 4
          |   └── next greater of 1 is 2
          └── next greater of 2 is 4
```

### Complexity

- **Time:** O(n) — each element pushed and popped at most once
- **Space:** O(n) — for the stack

---

## 12. Greedy Pattern

### Definition

Greedy algorithms make locally optimal choices at each step with the hope of finding a global optimum. They work when the problem has the greedy choice property and optimal substructure.

### When to Use

- Activity selection / interval scheduling
- Huffman coding
- Minimum number of coins (with specific coin denominations)
- Jump game
- Gas station problems
- Partitioning problems

### Template

```python
def greedy_algorithm(items):
    # Sort by some criterion
    items.sort(key=lambda x: x[ criterion ])

    result = []
    current = items[0]

    for item in items[1:]:
        if is_compatible(current, item):
            result.append(item)
            current = item

    return result
```

### Example Problems

| # | Problem | Description |
|---|---------|-------------|
| 1 | **Jump Game** (LC 55) | Can you reach the last index? |
| 2 | **Jump Game II** (LC 45) | Minimum jumps to reach end |
| 3 | **Gas Station** (LC 134) | Find starting gas station for circular tour |
| 4 | **Task Scheduler** (LC 621) | Minimum intervals to execute all tasks |

### ASCII Diagram

```
Jump Game: [2, 3, 1, 1, 4]

Greedy: Track the farthest reachable index

  Index:  0   1   2   3   4
  Value: [2,  3,  1,  1,  4]

  i=0: can jump to 0+2=2. farthest=2
  i=1: can jump to 1+3=4. farthest=4 ✓ (reached end!)

  Path: 0 → 1 → 4 (2 jumps)

Gas Station: gas=[1,2,3,4,5], cost=[3,4,5,1,2]

  net = [1-3, 2-4, 3-5, 4-1, 5-2] = [-2, -2, -2, 3, 3]
  prefix sum: [-2, -4, -6, -3, 0]

  Start at index 3 (first index where prefix starts rising)
  Verify: start=3, gas=[4,5,1,2,3], cost=[1,2,3,4,5]
    → 4-1=3, 3+5-2=6, 6+1-3=4, 4+2-1=5, 5+3-2=6 ≥ 0 ✓
```

### Complexity

- **Time:** O(n log n) — typically due to sorting
- **Space:** O(1) — usually constant extra space

---

## Pattern Selection Guide

Use this flowchart to choose the right pattern:

```
┌─────────────────────────────────────────────────────────────┐
│                    PATTERN SELECTION                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Is the input sorted?                                        │
│  ├── YES → Two Pointers / Binary Search                      │
│  └── NO                                                      │
│       │                                                      │
│       ▼                                                      │
│  Is it a subarray/substring problem?                         │
│  ├── YES → Sliding Window / Prefix Sum                       │
│  └── NO                                                      │
│       │                                                      │
│       ▼                                                      │
│  Is it a linked list with cycle?                             │
│  ├── YES → Fast & Slow Pointer                               │
│  └── NO                                                      │
│       │                                                      │
│       ▼                                                      │
│  Are there overlapping intervals?                            │
│  ├── YES → Merge Intervals                                   │
│  └── NO                                                      │
│       │                                                      │
│       ▼                                                      │
│  Is it a Top-K / streaming problem?                          │
│  ├── YES → Heap Pattern                                      │
│  └── NO                                                      │
│       │                                                      │
│       ▼                                                      │
│  Is it a graph problem?                                      │
│  ├── YES → Graph Traversal (BFS/DFS)                         │
│  └── NO                                                      │
│       │                                                      │
│       ▼                                                      │
│  Does it have optimal substructure?                          │
│  ├── YES → Can you make greedy choice?                       │
│  │         ├── YES → Greedy                                  │
│  │         └── NO → Dynamic Programming                      │
│  └── NO                                                      │
│       │                                                      │
│       ▼                                                      │
│  Is it a combinatorial search?                               │
│  ├── YES → Backtracking                                      │
│  └── NO                                                      │
│       │                                                      │
│       ▼                                                      │
│  Do you need next greater/smaller element?                   │
│  ├── YES → Monotonic Stack                                   │
│  └── NO → Analyze further...                                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Complexity Cheat Sheet

| Pattern | Time | Space | Key Insight |
|---------|------|-------|-------------|
| Two Pointers | O(n) | O(1) | Sorted input, two ends |
| Sliding Window | O(n) | O(k) | Contiguous subset |
| Prefix Sum | O(n) | O(n) | Precompute cumulative sums |
| Binary Search | O(log n) | O(1) | Monotonic search space |
| Fast & Slow | O(n) | O(1) | Cycle/middle detection |
| Merge Intervals | O(n log n) | O(n) | Sort + merge |
| Heap | O(n log k) | O(k) | Priority-based selection |
| Graph BFS/DFS | O(V+E) | O(V) | Explore all nodes |
| Knapsack DP | O(nW) | O(nW) | Weight-based selection |
| LCS/LIS | O(mn) / O(n log n) | O(mn) / O(n) | Sequence comparison |
| Grid DP | O(mn) | O(mn) | 2D path optimization |
| Backtracking | O(2ⁿ) / O(n!) | O(n) | Exhaustive search |
| Monotonic Stack | O(n) | O(n) | Next greater/smaller |
| Greedy | O(n log n) | O(1) | Local → global optimum |
