# LeetCode Patterns — Pattern-Based Approach

> 12 patterns that cover 90% of LeetCode problems. Learn the pattern, solve any variation.

## Why Pattern-Based Solving?

The biggest mistake in interview prep is solving problems in isolation. Real interviews present **unseen problems** — but those problems are variations of known patterns. If you recognize the pattern, you've already solved 80% of the problem.

### The Pattern Mindset

```
Instead of: "I've seen this problem before"
Think:      "This is a sliding window problem with a frequency constraint"
```

### Success Rate by Approach

| Approach | Recognition Rate | Solve Rate |
|----------|-----------------|------------|
| Random solving | 10% of unseen problems | 30% |
| Pattern-based | 70% of unseen problems | 75% |

---

## Pattern 1: Two Pointer

**When to use**: Paired elements, sorted arrays, palindrome checks, container problems.

**Template**:
```python
def two_pointer(arr: list[int]) -> int:
    left, right = 0, len(arr) - 1
    result = 0

    while left < right:
        current = arr[left] + arr[right]
        if current == target:
            return result
        elif current < target:
            left += 1
        else:
            right -= 1

    return result
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Valid Palindrome | Easy | [LC 125](https://leetcode.com/problems/valid-palindrome/) |
| Two Sum II | Medium | [LC 167](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/) |
| Container With Most Water | Medium | [LC 11](https://leetcode.com/problems/container-with-most-water/) |
| 3Sum | Medium | [LC 15](https://leetcode.com/problems/3sum/) |
| Trapping Rain Water | Hard | [LC 42](https://leetcode.com/problems/trapping-rain-water/) |

**Key Insight**: If the array is sorted, think two pointers first.

---

## Pattern 2: Sliding Window

**When to use**: Subarrays/substrings with constraints, min/max window, fixed-size window.

**Template**:
```python
def sliding_window(s: str) -> int:
    window = {}
    left = 0
    result = 0

    for right in range(len(s)):
        # Expand: add right character
        window[s[right]] = window.get(s[right], 0) + 1

        # Shrink: while window is invalid
        while window_is_invalid(window):
            window[s[left]] -= 1
            if window[s[left]] == 0:
                del window[s[left]]
            left += 1

        # Update answer
        result = max(result, right - left + 1)

    return result
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Best Time to Buy Stock | Easy | [LC 121](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) |
| Longest Substring Without Repeating | Medium | [LC 3](https://leetcode.com/problems/longest-substring-without-repeating-characters/) |
| Longest Repeating Character Replacement | Medium | [LC 424](https://leetcode.com/problems/longest-repeating-character-replacement/) |
| Minimum Window Substring | Hard | [LC 76](https://leetcode.com/problems/minimum-window-substring/) |
| Sliding Window Maximum | Hard | [LC 239](https://leetcode.com/problems/sliding-window-maximum/) |

**Key Insight**: Expand right, shrink left when invalid, update answer after each step.

---

## Pattern 3: Binary Search

**When to use**: Sorted data, searching for a value or condition, "minimum maximum" or "maximum minimum" problems.

**Template**:
```python
def binary_search(arr: list[int], target: int) -> int:
    left, right = 0, len(arr) - 1

    while left <= right:
        mid = left + (right - left) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1

    return -1
```

**Search on Answer Template**:
```python
def binary_search_answer() -> int:
    left, right = min_possible, max_possible

    while left < right:
        mid = left + (right - left) // 2
        if is_valid(mid):
            right = mid  # Try smaller
        else:
            left = mid + 1  # Need larger

    return left
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Binary Search | Easy | [LC 704](https://leetcode.com/problems/binary-search/) |
| Search a 2D Matrix | Medium | [LC 74](https://leetcode.com/problems/search-a-2d-matrix/) |
| Koko Eating Bananas | Medium | [LC 875](https://leetcode.com/problems/koko-eating-bananas/) |
| Find Min in Rotated Array | Medium | [LC 153](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/) |
| Search in Rotated Array | Medium | [LC 33](https://leetcode.com/problems/search-in-rotated-sorted-array/) |

**Key Insight**: Binary search on the answer space is O(log(range)) — much faster than linear scan.

---

## Pattern 4: Stack

**When to use**: Next greater/smaller element, parentheses matching, monotonic patterns, expression evaluation.

**Monotonic Stack Template**:
```python
def next_greater_element(arr: list[int]) -> list[int]:
    n = len(arr)
    result = [-1] * n
    stack = []  # Monotonic decreasing

    for i in range(n):
        while stack and arr[i] > arr[stack[-1]]:
            idx = stack.pop()
            result[idx] = arr[i]
        stack.append(i)

    return result
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Valid Parentheses | Easy | [LC 20](https://leetcode.com/problems/valid-parentheses/) |
| Min Stack | Medium | [LC 155](https://leetcode.com/problems/min-stack/) |
| Daily Temperatures | Medium | [LC 739](https://leetcode.com/problems/daily-temperatures/) |
| Largest Rectangle in Histogram | Hard | [LC 84](https://leetcode.com/problems/largest-rectangle-in-histogram/) |
| Car Fleet | Medium | [LC 853](https://leetcode.com/problems/car-fleet/) |

**Key Insight**: Monotonic stack is O(n) — it visits each element at most twice.

---

## Pattern 5: Linked List

**When to use**: Pointer manipulation, cycle detection, merge/split, reversal.

**Templates**:
```python
# Fast/Slow Pointer (Cycle Detection)
def has_cycle(head: ListNode) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            return True
    return False

# Reverse Linked List
def reverse(head: ListNode) -> ListNode:
    prev = None
    current = head
    while current:
        next_node = current.next
        current.next = prev
        prev = current
        current = next_node
    return prev
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Reverse Linked List | Easy | [LC 206](https://leetcode.com/problems/reverse-linked-list/) |
| Merge Two Sorted Lists | Easy | [LC 21](https://leetcode.com/problems/merge-two-sorted-lists/) |
| Linked List Cycle | Easy | [LC 141](https://leetcode.com/problems/linked-list-cycle/) |
| Reorder List | Medium | [LC 143](https://leetcode.com/problems/reorder-list/) |
| LRU Cache | Medium | [LC 146](https://leetcode.com/problems/lru-cache/) |

**Key Insight**: Use dummy nodes for head operations. Two pointers for middle/cycle.

---

## Pattern 6: Tree Traversal

**When to use**: Any problem on binary trees — depth, path, structure, comparison.

**Templates**:
```python
# DFS (Recursive)
def dfs(node: TreeNode) -> None:
    if not node:
        return
    # Process node (pre-order)
    dfs(node.left)
    # Process node (in-order)
    dfs(node.right)
    # Process node (post-order)

# BFS (Level Order)
def bfs(root: TreeNode) -> list[list[int]]:
    if not root:
        return []
    queue = deque([root])
    result = []
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        result.append(level)
    return result
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Maximum Depth | Easy | [LC 104](https://leetcode.com/problems/maximum-depth-of-binary-tree/) |
| Same Tree | Easy | [LC 100](https://leetcode.com/problems/same-tree/) |
| Lowest Common Ancestor | Medium | [LC 236](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/) |
| Level Order Traversal | Medium | [LC 102](https://leetcode.com/problems/binary-tree-level-order-traversal/) |
| Binary Tree Max Path Sum | Hard | [LC 124](https://leetcode.com/problems/binary-tree-maximum-path-sum/) |

**Key Insight**: Pre-order = node first, In-order = sorted for BST, Post-order = children first.

---

## Pattern 7: Graph (DFS/BFS)

**When to use**: Connectivity, paths, components, topological order, grid problems.

**Templates**:
```python
# DFS on Graph
def dfs(graph: dict[int, list[int]], node: int, visited: set) -> None:
    if node in visited:
        return
    visited.add(node)
    for neighbor in graph[node]:
        dfs(graph, neighbor, visited)

# BFS on Graph (Shortest Path)
def bfs(graph: dict[int, list[int]], start: int) -> dict[int, int]:
    queue = deque([start])
    distances = {start: 0}
    while queue:
        node = queue.popleft()
        for neighbor in graph[node]:
            if neighbor not in distances:
                distances[neighbor] = distances[node] + 1
                queue.append(neighbor)
    return distances

# Grid DFS (Number of Islands)
def grid_dfs(grid: list[list[str]], r: int, c: int) -> None:
    if (r < 0 or r >= len(grid) or
        c < 0 or c >= len(grid[0]) or
        grid[r][c] == '0'):
        return
    grid[r][c] = '0'  # Mark visited
    for dr, dc in [(0, 1), (0, -1), (1, 0), (-1, 0)]:
        grid_dfs(grid, r + dr, c + dc)
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Number of Islands | Medium | [LC 200](https://leetcode.com/problems/number-of-islands/) |
| Clone Graph | Medium | [LC 133](https://leetcode.com/problems/clone-graph/) |
| Course Schedule | Medium | [LC 207](https://leetcode.com/problems/course-schedule/) |
| Pacific Atlantic Water Flow | Medium | [LC 417](https://leetcode.com/problems/pacific-atlantic-water-flow/) |
| Word Ladder | Hard | [LC 127](https://leetcode.com/problems/word-ladder/) |

**Key Insight**: BFS for shortest path in unweighted graphs. DFS for connectivity/components.

---

## Pattern 8: Topological Sort

**When to use**: Ordering with dependencies, course schedules, task sequencing.

**Templates**:
```python
# Kahn's Algorithm (BFS)
def topological_sort(num_courses: int, prerequisites: list[list[int]]) -> list[int]:
    in_degree = [0] * num_courses
    graph = defaultdict(list)

    for dest, src in prerequisites:
        graph[src].append(dest)
        in_degree[dest] += 1

    queue = deque([i for i in range(num_courses) if in_degree[i] == 0])
    order = []

    while queue:
        node = queue.popleft()
        order.append(node)
        for neighbor in graph[node]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    return order if len(order) == num_courses else []
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Course Schedule | Medium | [LC 207](https://leetcode.com/problems/course-schedule/) |
| Course Schedule II | Medium | [LC 210](https://leetcode.com/problems/course-schedule-ii/) |
| Alien Dictionary | Hard | [LC 269](https://leetcode.com/problems/alien-dictionary/) |
| Parallel Courses | Medium | [LC 1136](https://leetcode.com/problems/parallel-courses/) |

**Key Insight**: If there's a cycle, topological sort is impossible — use this for cycle detection.

---

## Pattern 9: Dynamic Programming (1-D)

**When to use**: Optimization problems with overlapping subproblems, linear state transitions.

**Template**:
```python
def dp_linear(arr: list[int]) -> int:
    n = len(arr)
    dp = [0] * n

    # Base case
    dp[0] = arr[0]

    # Recurrence
    for i in range(1, n):
        dp[i] = max(dp[i-1], dp[i-2] + arr[i])

    return dp[-1]
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Climbing Stairs | Easy | [LC 70](https://leetcode.com/problems/climbing-stairs/) |
| House Robber | Medium | [LC 198](https://leetcode.com/problems/house-robber/) |
| Coin Change | Medium | [LC 322](https://leetcode.com/problems/coin-change/) |
| Longest Increasing Subsequence | Medium | [LC 300](https://leetcode.com/problems/longest-increasing-subsequence/) |
| Word Break | Medium | [LC 139](https://leetcode.com/problems/word-break/) |

**Key Insight**: Start with recursion + memoization, then optimize to bottom-up if needed.

---

## Pattern 10: Dynamic Programming (2-D)

**When to use**: Two sequences, grid paths, string operations, knapsack variants.

**Template**:
```python
def dp_2d(s1: str, s2: str) -> int:
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    # Base cases
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j

    # Recurrence
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i-1] == s2[j-1]:
                dp[i][j] = dp[i-1][j-1]
            else:
                dp[i][j] = 1 + min(
                    dp[i-1][j],    # Delete
                    dp[i][j-1],    # Insert
                    dp[i-1][j-1]   # Replace
                )

    return dp[m][n]
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Unique Paths | Medium | [LC 62](https://leetcode.com/problems/unique-paths/) |
| Longest Common Subsequence | Medium | [LC 1143](https://leetcode.com/problems/longest-common-subsequence/) |
| Edit Distance | Medium | [LC 72](https://leetcode.com/problems/edit-distance/) |
| Target Sum | Medium | [LC 494](https://leetcode.com/problems/target-sum/) |

**Key Insight**: dp[i][j] = answer for first i elements of sequence 1 and first j of sequence 2.

---

## Pattern 11: Backtracking

**When to use**: Generate all combinations/permutations, constraint satisfaction, puzzle solving.

**Template**:
```python
def backtrack(path: list, choices: list, result: list) -> None:
    if is_solution(path):
        result.append(path[:])  # Copy
        return

    for choice in choices:
        if choice in path:
            continue  # Skip invalid

        # Choose
        path.append(choice)

        # Explore
        backtrack(path, remaining_choices, result)

        # Unchoose (backtrack)
        path.pop()
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Subsets | Medium | [LC 78](https://leetcode.com/problems/subsets/) |
| Combination Sum | Medium | [LC 39](https://leetcode.com/problems/combination-sum/) |
| Permutations | Medium | [LC 46](https://leetcode.com/problems/permutations/) |
| Word Search | Medium | [LC 79](https://leetcode.com/problems/word-search/) |
| N-Queens | Hard | [LC 51](https://leetcode.com/problems/n-queens/) |

**Key Insight**: Choose → Explore → Unchoose. Always undo your choice before the next iteration.

---

## Pattern 12: Heap / Priority Queue

**When to use**: K-th largest/smallest, merge sorted streams, scheduling, running median.

**Template**:
```python
import heapq

def kth_largest(arr: list[int], k: int) -> int:
    min_heap = []

    for num in arr:
        heapq.heappush(min_heap, num)
        if len(min_heap) > k:
            heapq.heappop(min_heap)

    return min_heap[0]
```

**Problems**:
| Problem | Difficulty | Link |
|---------|------------|------|
| Kth Largest in Stream | Easy | [LC 703](https://leetcode.com/problems/kth-largest-element-in-a-stream/) |
| Last Stone Weight | Easy | [LC 1046](https://leetcode.com/problems/last-stone-weight/) |
| Task Scheduler | Medium | [LC 621](https://leetcode.com/problems/task-scheduler/) |
| Find Median from Data Stream | Hard | [LC 295](https://leetcode.com/problems/find-median-from-data-stream/) |
| Merge K Sorted Lists | Hard | [LC 23](https://leetcode.com/problems/merge-k-sorted-lists/) |

**Key Insight**: Python's heapq is a min-heap. For max-heap, negate values: `heapq.heappush(h, -val)`.

---

## Pattern Recognition Decision Tree

```
Start Here
    │
    ├── Is the input sorted or can it be sorted?
    │   ├── YES → Two Pointers or Binary Search
    │   └── NO → Continue
    │
    ├── Is it a substring/subarray problem?
    │   ├── Fixed size → Sliding Window
    │   ├── Variable size → Sliding Window
    │   └── NO → Continue
    │
    ├── Is it a tree problem?
    │   ├── YES → Tree Traversal (DFS/BFS)
    │   └── NO → Continue
    │
    ├── Is it a graph problem?
    │   ├── Finding shortest path → BFS
    │   ├── Connectivity/Components → DFS
    │   ├── Ordering with dependencies → Topological Sort
    │   └── Weighted edges → Dijkstra / Bellman-Ford
    │
    ├── Is it an optimization problem?
    │   ├── YES → Dynamic Programming or Greedy
    │   └── NO → Continue
    │
    ├── Is it about generating combinations/permutations?
    │   ├── YES → Backtracking
    │   └── NO → Continue
    │
    ├── Is it about K-th element or merging?
    │   ├── YES → Heap / Priority Queue
    │   └── NO → Continue
    │
    ├── Is it a parentheses/bracket problem?
    │   ├── YES → Stack
    │   └── NO → Continue
    │
    └── Is it a matrix/grid problem?
        ├── YES → DFS/BFS on grid
        └── NO → Think about the constraints
```

---

## Pattern Quick Reference

| Pattern | Time | Space | Key Signal |
|---------|------|-------|------------|
| Two Pointer | O(n) | O(1) | Sorted array, pair sum |
| Sliding Window | O(n) | O(k) | Substring/subarray constraint |
| Binary Search | O(log n) | O(1) | Sorted data, search space |
| Stack | O(n) | O(n) | Next greater/smaller |
| Linked List | O(n) | O(1) | Pointer manipulation |
| Tree DFS | O(n) | O(h) | Tree traversal, path |
| Tree BFS | O(n) | O(w) | Level-order processing |
| Graph DFS | O(V+E) | O(V) | Connectivity, cycles |
| Graph BFS | O(V+E) | O(V) | Shortest path, levels |
| Topological Sort | O(V+E) | O(V) | Dependency ordering |
| DP 1-D | O(n) | O(n) | Linear optimization |
| DP 2-D | O(mn) | O(mn) | Two sequences, grid |
| Backtracking | O(2^n) | O(n) | Generate all solutions |
| Heap | O(n log k) | O(k) | K-th element, merge |

---

## How to Practice Patterns

1. **Learn the template** — Write it from memory
2. **Solve 3 problems per pattern** — Easy first, then Medium
3. **Time yourself** — 20 min Easy, 30 min Medium
4. **If stuck** — Review the template, not the solution
5. **After solving** — Ask: "What signals told me to use this pattern?"

---

**Next:** [Interview-Strategy.md](./Interview-Strategy.md) — Master the interview itself
