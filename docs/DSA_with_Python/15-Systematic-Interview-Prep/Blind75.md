# Blind 75 — The Must-Solve LeetCode Problems

> 75 hand-picked problems that cover the most frequently asked interview questions at top tech companies.

## What is Blind 75?

Blind 75 is a curated list created by [Sean Prasad](https://www.teamblind.com/post/New-Year-Gift---Curated-List-of-Top-75-LeetCode-Questions-to-Save-You-O-Time-StuWW5fr) on Blind (the anonymous professional network). These 75 problems are the **highest-yield** questions across thousands of real interview experiences.

### Why Blind 75?

- **Coverage**: Hits every major data structure and algorithm pattern
- **Efficiency**: 75 problems vs. 3000+ on LeetCode
- **Frequency**: These problems appear repeatedly at FAANG/MAANG companies
- **Transferability**: Each problem teaches a pattern applicable to many others

## How to Use This List

1. Follow the **recommended study order** below
2. Time yourself: Easy (15 min), Medium (30 min), Hard (45 min)
3. Check the box when solved without looking at the solution
4. Mark for revision if you needed more than one attempt
5. Revisit checked problems weekly

## Checkboxes Legend

- `[ ]` Not Started
- `[~]` In Progress / Partially Solved
- `[x]` Solved Without Hints
- `[!]` Needs Revision

---

## Arrays & Hashing (9 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Contains Duplicate | Easy | Hash Set | [LC 217](https://leetcode.com/problems/contains-duplicate/) |
| 2 | Valid Anagram | Easy | Frequency Map | [LC 242](https://leetcode.com/problems/valid-anagram/) |
| 3 | Two Sum | Easy | HashMap Complement | [LC 1](https://leetcode.com/problems/two-sum/) |
| 4 | Group Anagrams | Medium | Sorted Key HashMap | [LC 49](https://leetcode.com/problems/group-anagrams/) |
| 5 | Top K Frequent Elements | Medium | Bucket Sort | [LC 347](https://leetcode.com/problems/top-k-frequent-elements/) |
| 6 | Product of Array Except Self | Medium | Prefix/Suffix Arrays | [LC 238](https://leetcode.com/problems/product-of-array-except-self/) |
| 7 | Valid Sudoku | Medium | Hash Set per Row/Col/Box | [LC 36](https://leetcode.com/problems/valid-sudoku/) |
| 8 | Encode and Decode Strings | Medium | Delimiter/Length Prefix | [LC 271](https://leetcode.com/problems/encode-and-decode-strings/) |
| 9 | Longest Consecutive Sequence | Medium | Hash Set Linear Scan | [LC 128](https://leetcode.com/problems/longest-consecutive-sequence/) |

```
Progress: [ ] / 9
```

### Study Tips — Arrays & Hashing
- **Two Sum**: The complement pattern is everywhere. Master it first.
- **Top K Frequent**: Bucket sort avoids the O(n log n) heap approach.
- **Encode/Decode**: Think about edge cases — what if the string contains delimiters?

---

## Two Pointers (3 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Valid Palindrome | Easy | Two Pointer from Ends | [LC 125](https://leetcode.com/problems/valid-palindrome/) |
| 2 | Trapping Rain Water | Hard | Two Pointer + Min Height | [LC 42](https://leetcode.com/problems/trapping-rain-water/) |
| 3 | Container With Most Water | Medium | Two Pointer Shrinking | [LC 11](https://leetcode.com/problems/container-with-most-water/) |

```
Progress: [ ] / 3
```

### Study Tips — Two Pointers
- **Rain Water**: The two-pointer approach is O(n) time, O(1) space — much better than the stack solution for interviews.
- **Container With Most Water**: Prove why moving the shorter pointer is always correct.

---

## Sliding Window (6 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Best Time to Buy and Sell Stock | Easy | Single Pass Min Tracking | [LC 121](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) |
| 2 | Longest Substring Without Repeating Characters | Medium | Sliding Window + HashSet | [LC 3](https://leetcode.com/problems/longest-substring-without-repeating-characters/) |
| 3 | Longest Repeating Character Replacement | Medium | Window + Max Frequency | [LC 424](https://leetcode.com/problems/longest-repeating-character-replacement/) |
| 4 | Minimum Window Substring | Hard | Sliding Window + Frequency Map | [LC 76](https://leetcode.com/problems/minimum-window-substring/) |
| 5 | Permutation in String | Medium | Frequency Map Comparison | [LC 567](https://leetcode.com/problems/permutation-in-string/) |
| 6 | Sliding Window Maximum | Hard | Deque Monotonic | [LC 239](https://leetcode.com/problems/sliding-window-maximum/) |

```
Progress: [ ] / 6
```

### Study Tips — Sliding Window
- **Template**: Expand right, shrink left when invalid, update answer.
- **Minimum Window Substring**: The hardest sliding window — practice until the template is automatic.
- **Sliding Window Maximum**: The deque approach is O(n). Don't use a heap.

---

## Stack (3 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Valid Parentheses | Easy | Matching Stack | [LC 20](https://leetcode.com/problems/valid-parentheses/) |
| 2 | Min Stack | Medium | Auxiliary Stack | [LC 155](https://leetcode.com/problems/min-stack/) |
| 3 | Daily Temperatures | Medium | Monotonic Decreasing Stack | [LC 739](https://leetcode.com/problems/daily-temperatures/) |

```
Progress: [ ] / 3
```

### Study Tips — Stack
- **Daily Temperatures**: Monotonic stack is the pattern — learn it well, it appears in 10+ problems.
- **Min Stack**: The O(1) getMin() trick is a classic follow-up.

---

## Binary Search (4 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Binary Search | Easy | Standard Template | [LC 704](https://leetcode.com/problems/binary-search/) |
| 2 | Search a 2D Matrix | Medium | Row/Col Binary Search | [LC 74](https://leetcode.com/problems/search-a-2d-matrix/) |
| 3 | Koko Eating Bananas | Medium | Binary Search on Answer | [LC 875](https://leetcode.com/problems/koko-eating-bananas/) |
| 4 | Find Minimum in Rotated Sorted Array | Medium | Modified Binary Search | [LC 153](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/) |

```
Progress: [ ] / 4
```

### Study Tips — Binary Search
- **Template**: Always use `left <= right` with `mid = left + (right - left) // 2`.
- **Koko Eating Bananas**: "Binary search on answer" is a critical pattern — you're searching for the minimum valid value.

---

## Linked List (7 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Reverse Linked List | Easy | In-Place Pointer Reversal | [LC 206](https://leetcode.com/problems/reverse-linked-list/) |
| 2 | Merge Two Sorted Lists | Easy | Dummy Head Merge | [LC 21](https://leetcode.com/problems/merge-two-sorted-lists/) |
| 3 | Linked List Cycle | Easy | Fast/Slow Pointer | [LC 141](https://leetcode.com/problems/linked-list-cycle/) |
| 4 | Reorder List | Medium | Find Middle + Reverse + Merge | [LC 143](https://leetcode.com/problems/reorder-list/) |
| 5 | Remove Nth Node From End | Medium | Two Pointer Gap | [LC 19](https://leetcode.com/problems/remove-nth-node-from-end-of-list/) |
| 6 | Copy List with Random Pointer | Medium | HashMap Old→New | [LC 138](https://leetcode.com/problems/copy-list-with-random-pointer/) |
| 7 | LRU Cache | Medium | HashMap + Doubly Linked List | [LC 146](https://leetcode.com/problems/lru-cache/) |

```
Progress: [ ] / 7
```

### Study Tips — Linked List
- **Dummy Head**: Always use a dummy node for merge/reorder problems — it simplifies edge cases.
- **LRU Cache**: This is the most asked design problem. Know it cold.
- **Reorder List**: Three-step pattern — find middle, reverse second half, merge.

---

## Trees (11 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Invert Binary Tree | Easy | DFS/BFS Traversal | [LC 226](https://leetcode.com/problems/invert-binary-tree/) |
| 2 | Maximum Depth of Binary Tree | Easy | Recursive DFS | [LC 104](https://leetcode.com/problems/maximum-depth-of-binary-tree/) |
| 3 | Same Tree | Easy | Recursive Comparison | [LC 100](https://leetcode.com/problems/same-tree/) |
| 4 | Subtree of Another Tree | Easy | Recursive DFS + Compare | [LC 572](https://leetcode.com/problems/subtree-of-another-tree/) |
| 5 | Lowest Common Ancestor | Medium | Post-Order DFS | [LC 236](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/) |
| 6 | Binary Tree Level Order Traversal | Medium | BFS with Queue | [LC 102](https://leetcode.com/problems/binary-tree-level-order-traversal/) |
| 7 | Validate Binary Search Tree | Medium | In-Order with Bounds | [LC 98](https://leetcode.com/problems/validate-binary-search-tree/) |
| 8 | Kth Smallest Element in BST | Medium | In-Order Traversal | [LC 230](https://leetcode.com/problems/kth-smallest-element-in-a-bst/) |
| 9 | Construct Binary Tree from Preorder and Inorder | Medium | Recursive Split | [LC 105](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/) |
| 10 | Binary Tree Maximum Path Sum | Hard | DFS with Global Max | [LC 124](https://leetcode.com/problems/binary-tree-maximum-path-sum/) |
| 11 | Serialize and Deserialize Binary Tree | Hard | BFS/DFS + Delimiter | [LC 297](https://leetcode.com/problems/serialize-and-deserialize-binary-tree/) |

```
Progress: [ ] / 11
```

### Study Tips — Trees
- **Recursive DFS**: Think in terms of "what does the current node return?"
- **LCA**: The key insight — if left and right both return non-null, current node is LCA.
- **Serialize/Deserialize**: Use a delimiter like `","` and `"#"` for null nodes.

---

## Tries (3 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Implement Trie | Medium | Trie Node Class | [LC 208](https://leetcode.com/problems/implement-trie-prefix-tree/) |
| 2 | Design Add and Search Words Data Structure | Medium | Trie + DFS with Wildcard | [LC 211](https://leetcode.com/problems/design-add-and-search-words-data-structure/) |
| 3 | Word Search II | Hard | Trie + Backtracking | [LC 212](https://leetcode.com/problems/word-search-ii/) |

```
Progress: [ ] / 3
```

### Study Tips — Tries
- **Implement Trie**: Foundation for all Trie problems. Know the insert/search/startsWith operations.
- **Word Search II**: Combines Trie + DFS + Backtracking — a comprehensive problem.

---

## Heap / Priority Queue (4 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Kth Largest Element in a Stream | Easy | Min Heap of Size K | [LC 703](https://leetcode.com/problems/kth-largest-element-in-a-stream/) |
| 2 | Last Stone Weight | Easy | Max Heap | [LC 1046](https://leetcode.com/problems/last-stone-weight/) |
| 3 | Task Scheduler | Medium | Greedy + Heap | [LC 621](https://leetcode.com/problems/task-scheduler/) |
| 4 | Find Median from Data Stream | Hard | Two Heaps (Max + Min) | [LC 295](https://leetcode.com/problems/find-median-from-data-stream/) |

```
Progress: [ ] / 4
```

### Study Tips — Heap
- **Two Heaps**: Maintain a max-heap for the lower half and min-heap for the upper half.
- **Task Scheduler**: The greedy approach with cooldown is the key insight.

---

## Backtracking (5 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Subsets | Medium | Include/Exclude | [LC 78](https://leetcode.com/problems/subsets/) |
| 2 | Combination Sum | Medium | Backtrack with Repetition | [LC 39](https://leetcode.com/problems/combination-sum/) |
| 3 | Permutations | Medium | Used Array / Swap | [LC 46](https://leetcode.com/problems/permutations/) |
| 4 | Word Search | Medium | DFS + Backtrack on Grid | [LC 79](https://leetcode.com/problems/word-search/) |
| 5 | Palindrome Partitioning | Medium | Backtrack + Palindrome Check | [LC 131](https://leetcode.com/problems/palindrome-partitioning/) |

```
Progress: [ ] / 5
```

### Study Tips — Backtracking
- **Template**: Choose → Explore → Unchoose
- **Subsets vs Permutations**: Subsets don't care about order; permutations do.
- **Word Search**: Mark cells as visited before recursing, unmark after.

---

## Graphs (7 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Number of Islands | Medium | DFS/BFS on Grid | [LC 200](https://leetcode.com/problems/number-of-islands/) |
| 2 | Clone Graph | Medium | HashMap + DFS/BFS | [LC 133](https://leetcode.com/problems/clone-graph/) |
| 3 | Max Area of Island | Medium | DFS with Area Counting | [LC 695](https://leetcode.com/problems/max-area-of-island/) |
| 4 | Course Schedule | Medium | Topological Sort (Cycle Detection) | [LC 207](https://leetcode.com/problems/course-schedule/) |
| 5 | Pacific Atlantic Water Flow | Medium | Reverse DFS from Borders | [LC 417](https://leetcode.com/problems/pacific-atlantic-water-flow/) |
| 6 | Word Ladder | Hard | BFS Shortest Path | [LC 127](https://leetcode.com/problems/word-ladder/) |
| 7 | Alien Dictionary | Hard | Topological Sort on Custom Order | [LC 269](https://leetcode.com/problems/alien-dictionary/) |

```
Progress: [ ] / 7
```

### Study Tips — Graphs
- **Number of Islands**: The classic grid DFS. Know the 4-directional template.
- **Course Schedule**: Topological sort = DFS cycle detection OR Kahn's algorithm (BFS).
- **Word Ladder**: BFS finds shortest path in unweighted graphs.

---

## Advanced Graph (4 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Network Delay Time | Medium | Dijkstra's Algorithm | [LC 743](https://leetcode.com/problems/network-delay-time/) |
| 2 | Swim in Rising Water | Hard | Binary Search + BFS/Union Find | [LC 778](https://leetcode.com/problems/swim-in-rising-water/) |
| 3 | Cheapest Flights Within K Stops | Medium | Bellman-Ford / Modified Dijkstra | [LC 787](https://leetcode.com/problems/cheapest-flights-within-k-stops/) |
| 4 | Reconstruct Itinerary | Hard | Eulerian Path (Hierholzer's) | [LC 332](https://leetcode.com/problems/reconstruct-itinerary/) |

```
Progress: [ ] / 4
```

### Study Tips — Advanced Graph
- **Dijkstra**: Always use a min-heap. Track visited nodes.
- **Bellman-Ford**: When edges have constraints (like K stops), use Bellman-Ford with K iterations.

---

## 1-D Dynamic Programming (9 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Climbing Stairs | Easy | Fibonacci DP | [LC 70](https://leetcode.com/problems/climbing-stairs/) |
| 2 | House Robber | Medium | Linear DP, Skip/Take | [LC 198](https://leetcode.com/problems/house-robber/) |
| 3 | House Robber II | Medium | Circular DP, Two Runs | [LC 213](https://leetcode.com/problems/house-robber-ii/) |
| 4 | Longest Increasing Subsequence | Medium | Binary Search DP | [LC 300](https://leetcode.com/problems/longest-increasing-subsequence/) |
| 5 | Coin Change | Medium | Unbounded Knapsack | [LC 322](https://leetcode.com/problems/coin-change/) |
| 6 | Maximum Product Subarray | Medium | Track Min and Max | [LC 152](https://leetcode.com/problems/maximum-product-subarray/) |
| 7 | Word Break | Medium | DP + Dictionary Lookup | [LC 139](https://leetcode.com/problems/word-break/) |
| 8 | Longest Common Subsequence | Medium | 2D DP Table | [LC 1143](https://leetcode.com/problems/longest-common-subsequence/) |
| 9 | Decode Ways | Medium | DP with Branching | [LC 91](https://leetcode.com/problems/decode-ways/) |

```
Progress: [ ] / 9
```

### Study Tips — 1-D DP
- **Recurrence First**: Write the recurrence relation before coding.
- **State Definition**: Be precise about what `dp[i]` represents.
- **Coin Change**: Classic unbounded knapsack — know the template.

---

## 2-D Dynamic Programming (5 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Unique Paths | Medium | 2D Grid DP | [LC 62](https://leetcode.com/problems/unique-paths/) |
| 2 | Longest Common Subsequence | Medium | 2D Table Fill | [LC 1143](https://leetcode.com/problems/longest-common-subsequence/) |
| 3 | Edit Distance | Medium | 2D DP with Operations | [LC 72](https://leetcode.com/problems/edit-distance/) |
| 4 | Target Sum | Medium | Knapsack Variation | [LC 494](https://leetcode.com/problems/target-sum/) |
| 5 | Coin Change 2 | Medium | Combinations DP | [LC 518](https://leetcode.com/problems/coin-change-2/) |

```
Progress: [ ] / 5
```

### Study Tips — 2-D DP
- **Grid DP**: Start from top-left, propagate to bottom-right.
- **String DP**: dp[i][j] = answer for first i chars of s1 and first j chars of s2.

---

## Greedy (4 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Maximum Subarray | Medium | Kadane's Algorithm | [LC 53](https://leetcode.com/problems/maximum-subarray/) |
| 2 | Jump Game | Medium | Greedy Farthest Reach | [LC 55](https://leetcode.com/problems/jump-game/) |
| 3 | Jump Game II | Medium | Greedy Level BFS | [LC 45](https://leetcode.com/problems/jump-game-ii/) |
| 4 | Gas Station | Medium | Net Surplus Greedy | [LC 134](https://leetcode.com/problems/gas-station/) |

```
Progress: [ ] / 4
```

### Study Tips — Greedy
- **Kadane's**: dp[i] = max(nums[i], dp[i-1] + nums[i]). O(n) time, O(1) space.
- **Jump Game**: Track the farthest reachable index as you iterate.

---

## Intervals (4 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Insert Interval | Medium | Merge with Scan | [LC 57](https://leetcode.com/problems/insert-interval/) |
| 2 | Merge Intervals | Medium | Sort + Linear Scan | [LC 56](https://leetcode.com/problems/merge-intervals/) |
| 3 | Non-overlapping Intervals | Medium | Sort by End, Greedy | [LC 435](https://leetcode.com/problems/non-overlapping-intervals/) |
| 4 | Meeting Rooms II | Medium | Min Heap for Overlaps | [LC 253](https://leetcode.com/problems/meeting-rooms-ii/) |

```
Progress: [ ] / 4
```

### Study Tips — Intervals
- **Always Sort**: Sort by start time or end time depending on the problem.
- **Meeting Rooms II**: Count overlapping intervals using a min-heap.

---

## Matrix (4 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Spiral Matrix | Medium | Layer-by-Layer Traversal | [LC 54](https://leetcode.com/problems/spiral-matrix/) |
| 2 | Rotate Image | Medium | Transpose + Reverse | [LC 48](https://leetcode.com/problems/rotate-image/) |
| 3 | Set Matrix Zeroes | Medium | Marker Rows/Cols | [LC 73](https://leetcode.com/problems/set-matrix-zeroes/) |
| 4 | Word Search | Medium | DFS Backtracking | [LC 79](https://leetcode.com/problems/word-search/) |

```
Progress: [ ] / 4
```

### Study Tips — Matrix
- **Rotate Image**: Transpose (swap rows/cols) then reverse each row.
- **Set Matrix Zeroes**: Use first row/col as markers to achieve O(1) extra space.

---

## Bit Manipulation (3 Problems)

| # | Problem | Difficulty | Key Pattern | Link |
|---|---------|------------|-------------|------|
| 1 | Single Number | Easy | XOR All Elements | [LC 136](https://leetcode.com/problems/single-number/) |
| 2 | Number of 1 Bits | Easy | Brian Kernighan's | [LC 191](https://leetcode.com/problems/number-of-1-bits/) |
| 3 | Count Bits | Easy | DP + LSB | [LC 338](https://leetcode.com/problems/counting-bits/) |

```
Progress: [ ] / 3
```

### Study Tips — Bit Manipulation
- **XOR**: a ^ a = 0, a ^ 0 = a. XOR all elements to find the unique one.
- **Brian Kernighan**: n & (n-1) removes the lowest set bit.

---

## Summary Statistics

| Category | Count | Easy | Medium | Hard |
|----------|-------|------|--------|------|
| Arrays & Hashing | 9 | 3 | 6 | 0 |
| Two Pointers | 3 | 1 | 1 | 1 |
| Sliding Window | 6 | 1 | 3 | 2 |
| Stack | 3 | 1 | 2 | 0 |
| Binary Search | 4 | 1 | 3 | 0 |
| Linked List | 7 | 3 | 4 | 0 |
| Trees | 11 | 4 | 5 | 2 |
| Tries | 3 | 0 | 2 | 1 |
| Heap | 4 | 2 | 1 | 1 |
| Backtracking | 5 | 0 | 5 | 0 |
| Graphs | 7 | 0 | 5 | 2 |
| Advanced Graph | 4 | 0 | 2 | 2 |
| 1-D DP | 9 | 1 | 8 | 0 |
| 2-D DP | 5 | 0 | 5 | 0 |
| Greedy | 4 | 0 | 4 | 0 |
| Intervals | 4 | 0 | 4 | 0 |
| Matrix | 4 | 0 | 4 | 0 |
| Bit Manipulation | 3 | 3 | 0 | 0 |
| **Total** | **98** | **20** | **64** | **11** |

> Note: Some problems appear in multiple categories. The unique count is 75.

---

## Recommended Study Order

```
Week 1: Arrays & Hashing → Two Pointers → Sliding Window → Stack
Week 2: Binary Search → Linked List → Trees
Week 3: Tries → Heap → Backtracking
Week 4: Graphs → Advanced Graph
Week 5: 1-D DP → 2-D DP → Greedy → Intervals → Matrix → Bit Manipulation
```

---

**Next:** [NeetCode150.md](./NeetCode150.md) — Expand to 150 problems for deeper preparation
