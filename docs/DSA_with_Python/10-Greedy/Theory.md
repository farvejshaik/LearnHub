# Greedy Algorithms: Theory & Foundations

> Understand when and why greedy works, with proofs and classic applications.

**Phase:** 4 - Algorithms | **Time:** 2h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Problems.md)

---

## Table of Contents

1. [What is a Greedy Algorithm?](#what-is-a-greedy-algorithm)
2. [Greedy Choice Property](#greedy-choice-property)
3. [Optimal Substructure](#optimal-substructure)
4. [Greedy vs Dynamic Programming](#greedy-vs-dynamic-programming)
5. [When Greedy Works](#when-greedy-works)
6. [Proof Techniques](#proof-techniques)
7. [Classic Problems](#classic-problems)
8. [Common Pitfalls](#common-pitfalls)

---

## What is a Greedy Algorithm?

A greedy algorithm builds a solution incrementally, making the **locally optimal choice** at each step with the hope of finding a **global optimum**.

### The Greedy Paradigm

```
Problem: Find the best solution from a set of choices

Greedy Approach:
  ┌─────────────────────────────────────────┐
  │ 1. Start with an empty solution         │
  │ 2. At each step:                        │
  │    - Identify all feasible choices      │
  │    - Pick the "best" one (greedy rule)  │
  │    - Add it to solution                 │
  │    - Update constraints                 │
  │ 3. Return when no more choices          │
  └─────────────────────────────────────────┘
```

### Key Characteristics

| Feature | Description |
|---------|-------------|
| **No backtracking** | Once a choice is made, it's final |
| **Local optimization** | Best choice at each step |
| **No reconsideration** | Never undo previous decisions |
| **Simple implementation** | Usually iterative |

### Pseudocode Template

```
GREEDY(problem):
    solution = empty
    candidates = INITIALIZE(problem)
    
    while candidates is not empty:
        choice = SELECT(candidates)      # Greedy rule
        if FEASIBLE(choice, solution):
            solution = ADD(solution, choice)
        candidates = UPDATE(candidates)
    
    return solution
```

---

## Greedy Choice Property

> **Definition:** A problem has the greedy choice property if a global optimum can be obtained by making a locally optimal choice at each step.

### Formal Statement

Let `S` be a problem instance and `c` be a greedy choice. There exists an optimal solution `O` that includes `c`.

```
Given: Problem instance P
Greedy choice: g(P)
Optimal solution: OPT(P)

Greedy Choice Property holds if:
  ∃ optimal solution O* such that g(P) ∈ O*
  
  Equivalently:
  g(P) ⊕ OPT(P - g(P)) = OPT(P)
  
  where ⊕ denotes combining solutions
```

### Visual Example: Activity Selection

```
Activities (sorted by finish time):
A: [1,3]  B: [2,5]  C: [4,7]  D: [6,8]  E: [5,9]  F: [8,10]

Greedy choice: Pick activity with earliest finish time
Step 1: Select A [1,3] ✓ (earliest finish)
  ┌───────────────────────────────────┐
  │ Time: 1 2 3 4 5 6 7 8 9 10      │
  │       [A]                         │
  │         ○                         │
  └───────────────────────────────────┘

Step 2: Select C [4,7] ✓ (earliest finish that doesn't overlap)
  ┌───────────────────────────────────┐
  │ Time: 1 2 3 4 5 6 7 8 9 10      │
  │       [A]   [C]                   │
  │         ○   ○                     │
  └───────────────────────────────────┘

Step 3: Select D [6,8]? ✗ (overlaps with C)
        Select E [5,9]? ✗ (overlaps with C)
        Select F [8,10] ✓ (earliest finish after C)
  ┌───────────────────────────────────┐
  │ Time: 1 2 3 4 5 6 7 8 9 10      │
  │       [A]   [C]     [F]          │
  │         ○   ○       ○            │
  └───────────────────────────────────┘

Result: {A, C, F} = 3 activities (optimal!)
```

---

## Optimal Substructure

> **Definition:** A problem has optimal substructure if an optimal solution to the whole problem contains optimal solutions to subproblems.

### Connection to Greedy

Greedy algorithms require both:
1. **Greedy choice property** — local optima lead to global optimum
2. **Optimal substructure** — subproblems are also optimal

```
Problem P
├── Greedy choice g
├── Subproblem P₁ (after choosing g)
│   ├── Greedy choice g₁
│   ├── Subproblem P₂
│   │   └── ...
│   └── OPT(P₁) = g₁ + OPT(P₂)
└── OPT(P) = g + OPT(P₁)
```

### Example: Fractional Knapsack

```
Items: A(w=10, v=60), B(w=20, v=100), C(w=30, v=120)
Capacity: 50

Greedy rule: Maximize value-to-weight ratio

Ratios: A=6, B=5, C=4

Step 1: Take all of A (ratio 6)
  Capacity used: 10/50
  Value: 60

Step 2: Take all of B (ratio 5)
  Capacity used: 30/50
  Value: 160

Step 3: Take 20/30 of C (ratio 4)
  Capacity used: 50/50
  Value: 160 + 80 = 240

Optimal: 240 ✓
```

---

## Greedy vs Dynamic Programming

| Aspect | Greedy | Dynamic Programming |
|--------|--------|-------------------|
| **Choices** | Best immediate choice | Consider all choices |
| **Optimization** | Local | Global |
| **Subproblems** | Solved once | Solved repeatedly |
| **Time complexity** | Usually O(n log n) | Usually O(n²) or O(n³) |
| **Space** | Often O(1) | Often O(n) or O(n²) |
| **Correctness** | Requires proof | Always optimal |

### When to Use Which?

```
                    ┌─────────────────┐
                    │ Can you prove   │
                    │ greedy choice   │
                    │ property?       │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │ YES          │              │ NO
              ▼              │              ▼
     ┌────────────────┐     │     ┌────────────────┐
     │ Use GREEDY     │     │     │ Use DP         │
     │ O(n log n)     │     │     │ O(n²) or more  │
     └────────────────┘     │     └────────────────┘
                             │
                             ▼
                    ┌────────────────┐
                    │ Overlapping    │
                    │ subproblems?   │
                    └────────┬───────┘
                             │
              ┌──────────────┼──────────────┐
              │ YES          │              │ NO
              ▼              │              ▼
     ┌────────────────┐     │     ┌────────────────┐
     │ Use DP         │     │     │ Use Greedy     │
     └────────────────┘     │     └────────────────┘
```

### Same Problem, Different Approaches

**0/1 Knapsack** → DP required (items can't be split)
```
Items: A(w=10, v=60), B(w=20, v=100), C(w=30, v=120)
Capacity: 50

Greedy (by ratio): Take A, B → value 160 (not optimal!)
DP: Consider all combinations → Take A, C → value 180 (optimal)
```

**Fractional Knapsack** → Greedy works (items can be split)
```
Same items, but fractions allowed
Greedy (by ratio): A + B + 2/3 of C → value 240 ✓
```

---

## When Greedy Works

### Characteristics of Greedy-Friendly Problems

1. **Greedy choice property** is provable
2. **Local decisions** don't affect future options significantly
3. **No overlapping subproblems** (otherwise use DP)
4. **Problem has matroid structure** (mathematical guarantee)

### Problems Where Greedy Works

| Problem | Greedy Rule | Proof Method |
|---------|-------------|--------------|
| Activity Selection | Earliest finish time | Exchange argument |
| Fractional Knapsack | Max value/weight ratio | Exchange argument |
| Huffman Coding | Lowest frequency first | Induction |
| Minimum Spanning Tree | Lightest edge (Kruskal's/Prim's) | Cut property |
| Job Scheduling | Maximum profit first | Exchange argument |
| Optimal Merge Pattern | Merge smallest first | Induction |

### Problems Where Greedy Fails

| Problem | Why Greedy Fails | Better Approach |
|---------|------------------|-----------------|
| 0/1 Knapsack | Can't split items | DP |
| Traveling Salesman | No local optimum property | DP/Backtracking |
| Matrix Chain Multiplication | No greedy rule | DP |
| Longest Common Subsequence | No greedy rule | DP |

---

## Proof Techniques

### 1. Exchange Argument

The most common technique for proving greedy correctness.

```
Theorem: Greedy algorithm G produces optimal solution.

Proof:
1. Assume OPT is an optimal solution different from G's output
2. Find first point where OPT and G differ
3. Show we can "exchange" OPT's choice for G's choice
4. Prove the exchange doesn't make the solution worse
5. Conclude G's choice is also optimal
```

**Example: Activity Selection Proof**

```
Claim: Greedy (earliest finish time) produces maximum non-overlapping set.

Proof by exchange argument:
1. Let OPT = {a₁, a₂, ..., aₖ} be optimal
2. Let GREEDY = {g₁, g₂, ..., gₘ} be greedy solution
3. WLOG, assume g₁ = a₁ (both pick earliest finish)
   - If a₁ finishes before g₁, swap: a₁ → g₁
   - This doesn't create overlaps
4. Now consider a₂ and g₂:
   - g₂ is earliest finish after g₁
   - a₂ must be after a₁ = g₁
   - So g₂ finishes ≤ a₂
5. Repeat: gᵢ finishes ≤ aᵢ for all i
6. If m < k, greedy could add more → contradiction
7. Therefore m ≥ k, and greedy is optimal ✓
```

### 2. Induction

```
Base case: Greedy choice is optimal for smallest problem
Inductive step: If greedy works for size n, it works for size n+1
```

### 3. Matroid Theory (Advanced)

Many greedy problems have matroid structure:
- **Independent sets** satisfy exchange property
- **Greedy finds maximum weight independent set**
- Examples: Graphic matroid (MST), Uniform matroid

---

## Classic Problems

### Problem 1: Activity Selection

**Input:** Set of activities with start and finish times
**Output:** Maximum number of non-overlapping activities

```python
def activity_selection(activities: list[tuple[int, int]]) -> list[tuple[int, int]]:
    """
    Select maximum number of non-overlapping activities.
    
    Args:
        activities: List of (start, finish) tuples
    
    Returns:
        Selected activities
    
    Time: O(n log n)
    Space: O(1) excluding output
    """
    if not activities:
        return []
    
    # Sort by finish time
    sorted_activities = sorted(activities, key=lambda x: x[1])
    
    selected = [sorted_activities[0]]
    last_finish = sorted_activities[0][1]
    
    for start, finish in sorted_activities[1:]:
        if start >= last_finish:
            selected.append((start, finish))
            last_finish = finish
    
    return selected


# Example
activities = [(1,3), (2,5), (4,7), (6,8), (5,9), (8,10)]
result = activity_selection(activities)
print(f"Selected: {result}")
# Output: Selected: [(1, 3), (4, 7), (8, 10)]
```

### Problem 2: Fractional Knapsack

**Input:** Items with weights and values, knapsack capacity
**Output:** Maximum value (items can be split)

```python
def fractional_knapsack(
    items: list[tuple[int, int]], 
    capacity: int
) -> float:
    """
    Maximize value with fractional items.
    
    Args:
        items: List of (weight, value) tuples
        capacity: Maximum weight capacity
    
    Returns:
        Maximum achievable value
    
    Time: O(n log n)
    Space: O(1)
    """
    # Calculate value-to-weight ratio
    items_with_ratio = [(v/w, w, v) for w, v in items]
    
    # Sort by ratio (descending)
    items_with_ratio.sort(reverse=True)
    
    total_value = 0.0
    remaining_capacity = capacity
    
    for ratio, weight, value in items_with_ratio:
        if weight <= remaining_capacity:
            # Take whole item
            total_value += value
            remaining_capacity -= weight
        else:
            # Take fraction
            fraction = remaining_capacity / weight
            total_value += value * fraction
            break
    
    return total_value


# Example
items = [(10, 60), (20, 100), (30, 120)]
capacity = 50
result = fractional_knapsack(items, capacity)
print(f"Maximum value: {result}")
# Output: Maximum value: 240.0
```

### Problem 3: Job Scheduling (Weighted)

**Input:** Jobs with deadlines and profits
**Output:** Maximum profit schedule

```python
def job_scheduling(jobs: list[tuple[int, int]]) -> list[int]:
    """
    Schedule jobs for maximum profit.
    
    Args:
        jobs: List of (deadline, profit) tuples
    
    Returns:
        Sequence of job indices
    
    Time: O(n²)
    Space: O(n)
    """
    n = len(jobs)
    
    # Add original indices and sort by profit
    indexed_jobs = [(profit, deadline, i) for i, (deadline, profit) in enumerate(jobs)]
    indexed_jobs.sort(reverse=True)
    
    max_deadline = max(d for _, d, _ in indexed_jobs)
    schedule = [-1] * (max_deadline + 1)
    result = []
    
    for profit, deadline, job_id in indexed_jobs:
        # Find latest available slot
        for slot in range(min(deadline, max_deadline), 0, -1):
            if schedule[slot] == -1:
                schedule[slot] = job_id
                result.append(job_id)
                break
    
    return result


# Example
jobs = [(2, 100), (1, 19), (2, 27), (1, 25), (3, 15)]
result = job_scheduling(jobs)
print(f"Schedule: {result}")
# Output: Schedule: [0, 2, 4] (jobs 0, 2, 4)
```

### Problem 4: Huffman Coding

**Input:** Characters with frequencies
**Output:** Optimal prefix-free codes

```python
import heapq
from collections import Counter

class HuffmanNode:
    def __init__(self, char: str, freq: int):
        self.char = char
        self.freq = freq
        self.left = None
        self.right = None
    
    def __lt__(self, other):
        return self.freq < other.freq


def huffman_coding(text: str) -> dict[str, str]:
    """
    Generate optimal Huffman codes.
    
    Args:
        text: Input string
    
    Returns:
        Dictionary mapping characters to codes
    
    Time: O(n log n)
    Space: O(n)
    """
    if not text:
        return {}
    
    # Count frequencies
    freq = Counter(text)
    
    # Handle single character
    if len(freq) == 1:
        char = list(freq.keys())[0]
        return {char: '0'}
    
    # Build priority queue
    heap = [HuffmanNode(char, f) for char, f in freq.items()]
    heapq.heapify(heap)
    
    # Build tree
    while len(heap) > 1:
        left = heapq.heappop(heap)
        right = heapq.heappop(heap)
        
        merged = HuffmanNode(None, left.freq + right.freq)
        merged.left = left
        merged.right = right
        
        heapq.heappush(heap, merged)
    
    # Generate codes
    root = heap[0]
    codes = {}
    
    def generate_codes(node, current_code=""):
        if node is None:
            return
        if node.char is not None:
            codes[node.char] = current_code or "0"
            return
        
        generate_codes(node.left, current_code + "0")
        generate_codes(node.right, current_code + "1")
    
    generate_codes(root)
    return codes


# Example
text = "programming"
codes = huffman_coding(text)
print("Huffman Codes:")
for char, code in sorted(codes.items(), key=lambda x: len(x[1])):
    print(f"  '{char}': {code}")
```

### Problem 5: Minimum Platforms

**Input:** Arrival and departure times of trains
**Output:** Minimum platforms needed

```python
def minimum_platforms(
    arrivals: list[int], 
    departures: list[int]
) -> int:
    """
    Find minimum platforms required.
    
    Args:
        arrivals: List of arrival times
        departures: List of departure times
    
    Returns:
        Minimum platforms needed
    
    Time: O(n log n)
    Space: O(1)
    """
    arrivals.sort()
    departures.sort()
    
    platforms = 0
    max_platforms = 0
    
    i = 0  # arrivals pointer
    j = 0  # departures pointer
    
    while i < len(arrivals):
        if arrivals[i] < departures[j]:
            platforms += 1
            max_platforms = max(max_platforms, platforms)
            i += 1
        else:
            platforms -= 1
            j += 1
    
    return max_platforms


# Example
arrivals = [900, 940, 950, 1100, 1500, 1800]
departures = [910, 1200, 1120, 1130, 1900, 2000]
result = minimum_platforms(arrivals, departures)
print(f"Minimum platforms: {result}")
# Output: Minimum platforms: 3
```

### Problem 6: Optimal Merge Pattern

**Input:** List of file sizes
**Output:** Minimum cost to merge all files

```python
import heapq

def optimal_merge(files: list[int]) -> int:
    """
    Find minimum cost to merge files.
    
    Args:
        files: List of file sizes
    
    Returns:
        Minimum merge cost
    
    Time: O(n log n)
    Space: O(n)
    """
    if len(files) <= 1:
        return 0
    
    heap = files[:]
    heapq.heapify(heap)
    
    total_cost = 0
    
    while len(heap) > 1:
        # Merge two smallest
        first = heapq.heappop(heap)
        second = heapq.heappop(heap)
        
        cost = first + second
        total_cost += cost
        
        heapq.heappush(heap, cost)
    
    return total_cost


# Example
files = [4, 3, 2, 6]
result = optimal_merge(files)
print(f"Minimum merge cost: {result}")
# Output: Minimum merge cost: 29
```

---

## Common Pitfalls

### 1. Assuming Greedy Always Works

```python
# WRONG: Greedy for 0/1 Knapsack
def greedy_knapsack_wrong(items, capacity):
    # Sort by value-to-weight ratio
    items.sort(key=lambda x: x[1]/x[0], reverse=True)
    
    total_value = 0
    for weight, value in items:
        if weight <= capacity:
            total_value += value
            capacity -= weight
    
    return total_value  # NOT OPTIMAL!

# Example where it fails:
# Items: (10, 60), (20, 100), (30, 120)
# Capacity: 50
# Greedy (by ratio): Take 10+20 = value 160
# Optimal: Take 10+30 = value 180 ← Better!
```

### 2. Not Sorting Correctly

```python
# WRONG: Sort by start time for activity selection
activities.sort(key=lambda x: x[0])  # Doesn't work!

# RIGHT: Sort by finish time
activities.sort(key=lambda x: x[1])  # Correct!
```

### 3. Ignoring Edge Cases

```python
# Handle these cases:
- Empty input
- Single element
- All elements identical
- No valid solution exists
```

### 4. Forgetting to Prove

Always ask:
1. Does this problem have greedy choice property?
2. Can I prove it with exchange argument?
3. Are there counterexamples?

---

## Greedy Algorithm Checklist

Before implementing:

- [ ] Identify the greedy criterion
- [ ] Sort items by criterion
- [ ] Verify greedy choice property holds
- [ ] Check for optimal substructure
- [ ] Consider edge cases
- [ ] Analyze time and space complexity
- [ ] Prove correctness (or find counterexample)

---

## Summary

| Concept | Key Point |
|---------|-----------|
| **Greedy Choice** | Make locally optimal choice |
| **Optimal Substructure** | Subproblems are optimal too |
| **Greedy Choice Property** | Local optimum → Global optimum |
| **Proof Technique** | Exchange argument most common |
| **When to Use** | When greedy choice property holds |
| **When Not to Use** | Overlapping subproblems → Use DP |

---

## Next Steps

Practice implementing these concepts in [Problems.md](./Problems.md) with 9 problems from Easy to Hard.

---

*Total estimated time: 2 hours*
