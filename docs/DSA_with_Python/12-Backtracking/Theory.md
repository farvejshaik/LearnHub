# Backtracking: Theory & Foundations

> Understand the art of exploring, choosing, and unchoosing to find all solutions.

**Phase:** 4/5 - Algorithms/Advanced | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Problems.md)

---

## Table of Contents

1. [What is Backtracking?](#what-is-backtracking)
2. [Decision Space](#decision-space)
3. [The Explore/Choose/Unchoose Pattern](#the-explorechooseunchoose-pattern)
4. [Backtracking Template](#backtracking-template)
5. [Recursion Trees & ASCII Diagrams](#recursion-trees--ascii-diagrams)
6. [Core Patterns](#core-patterns)
7. [Pruning Strategies](#pruning-strategies)
8. [Complexity Analysis](#complexity-analysis)

---

## What is Backtracking?

Backtracking is an algorithmic technique for solving problems recursively by trying to build a solution incrementally, one piece at a time, removing solutions that fail to satisfy the constraints at any point.

### The Core Idea

```
Backtracking = DFS + Early Pruning

Key Insight:
  "Try something. If it doesn't work, undo it and try something else."

Unlike brute force:
  - Brute force: Generate ALL possible solutions, check each
  - Backtracking: Build solutions incrementally, STOP when invalid
```

### When to Use

```
Use backtracking when:
├── You need to find ALL solutions
├── You need to find ONE solution (any valid one)
├── You need to COUNT solutions
├── The problem has constraints that eliminate branches
└── The solution space is exponential but prunable
```

### Backtracking vs Recursion vs Brute Force

```
Problem: Find all subsets of [1, 2, 3]

Brute Force: Generate all 2³ = 8 combinations, check each
  → Always O(2ⁿ) work

Recursion: Recursively include/exclude each element
  → Still O(2ⁿ) but more structured

Backtracking: Recursion + pruning invalid branches early
  → Can be O(2ⁿ) worst case, but often much faster
```

| Feature | Brute Force | Recursion | Backtracking |
|---------|-------------|-----------|--------------|
| Approach | Generate all | Divide & conquer | Build & prune |
| Pruning | None | None | Yes |
| Structure | Flat loops | Recursive tree | Recursive tree |
| Efficiency | Worst | Better | Best |

---

## Decision Space

The **decision space** is the set of all choices you can make at each step of building a solution.

### Visualizing Decision Space

```
Problem: Subsets of [1, 2, 3]

Decision at each step: Include or Exclude current element

                        Start
                       /     \
                    1 in    1 out
                    /         \
               2 in          2 in
              /     \       /     \
           3 in   3 out  3 in   3 out
            ↓       ↓      ↓       ↓
         [1,2,3] [1,2]  [1,3]   [1]   [2,3]  [2]  [3]   []

Decision tree has 2ⁿ leaf nodes (one per subset)
```

### Decision Space Components

```
Decision Space = {State, Choices, Constraints}

State:      Current configuration (partial solution)
Choices:    What options do we have at this state?
Constraints: What choices are valid?
```

### Example: N-Queens (4x4)

```
State: Positions of queens in rows 0 to current_row - 1
Choices: Column position for queen in current row
Constraints: Queen cannot attack any placed queen

Row 0: Try all 4 columns
Row 1: Try columns not attacked by queen in row 0
Row 2: Try columns not attacked by queens in rows 0-1
Row 3: Try columns not attacked by queens in rows 0-2
```

---

## The Explore/Choose/Unchoose Pattern

This is the fundamental pattern of backtracking:

```
1. CHOOSE: Make a decision (add to solution)
2. EXPLORE: Recurse with updated state
3. UNCHOOSE: Undo the decision (backtrack)

Why undo?
  → Because we need to try OTHER choices at this level
  → Without undoing, we'd be stuck with the first valid choice
```

### Visual Example: Permutations of [1, 2, 3]

```
Choose 1 → Explore → Unchoose 1
├── Choose 2 → Explore → Unchoose 2
│   ├── Choose 3 → [1, 2, 3] ✓
│   └── (unchoose 3)
├── Choose 3 → Explore → Unchoose 3
│   ├── Choose 2 → [1, 3, 2] ✓
│   └── (unchoose 2)
└── (back to start)

Choose 2 → Explore → Unchoose 2
├── Choose 1 → Explore → Unchoose 1
│   ├── Choose 3 → [2, 1, 3] ✓
│   └── (unchoose 3)
├── Choose 3 → Explore → Unchoose 3
│   ├── Choose 1 → [2, 3, 1] ✓
│   └── (unchoose 1)
└── (back to start)

Choose 3 → Explore → Unchoose 3
├── Choose 1 → Explore → Unchoose 1
│   ├── Choose 2 → [3, 1, 2] ✓
│   └── (unchoose 2)
├── Choose 2 → Explore → Unchoose 2
│   ├── Choose 1 → [3, 2, 1] ✓
│   └── (unchoose 1)
└── (back to start)

Total: 3! = 6 permutations found
```

### Code Example

```python
def permutations(nums: list[int]) -> list[list[int]]:
    result: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(nums)
    
    def backtrack() -> None:
        if len(path) == len(nums):
            result.append(path[:])  # Copy of valid solution
            return
        
        for i in range(len(nums)):
            if used[i]:
                continue  # PRUNE: already used
            
            # CHOOSE
            path.append(nums[i])
            used[i] = True
            
            # EXPLORE
            backtrack()
            
            # UNCHOOSE (backtrack)
            path.pop()
            used[i] = False
    
    backtrack()
    return result
```

---

## Backtracking Template

### General Template

```python
def backtrack(state, choices):
    """
    General backtracking template.
    
    Args:
        state: Current partial solution
        choices: Available options at this state
    
    Returns:
        Solutions found
    """
    if is_solution(state):
        record(state)
        return
    
    for choice in choices:
        if not is_valid(state, choice):
            continue  # Prune invalid branch
        
        # CHOOSE
        make_choice(state, choice)
        
        # EXPLORE
        backtrack(state, get_remaining_choices(choice))
        
        # UNCHOOSE (backtrack)
        undo_choice(state, choice)
```

### Template Variations

#### Variation 1: Track Used Elements

```python
def backtrack(path: list, used: list[bool], candidates: list) -> None:
    if len(path) == len(candidates):
        result.append(path[:])
        return
    
    for i in range(len(candidates)):
        if used[i]:
            continue
        
        # CHOOSE
        path.append(candidates[i])
        used[i] = True
        
        # EXPLORE
        backtrack(path, used, candidates)
        
        # UNCHOOSE
        path.pop()
        used[i] = False
```

#### Variation 2: Track Remaining Candidates

```python
def backtrack(path: list, remaining: list) -> None:
    if not remaining:
        result.append(path[:])
        return
    
    for i, choice in enumerate(remaining):
        # CHOOSE
        path.append(choice)
        new_remaining = remaining[:i] + remaining[i+1:]
        
        # EXPLORE
        backtrack(path, new_remaining)
        
        # UNCHOOSE
        path.pop()
```

#### Variation 3: Index-Based (No Used Array)

```python
def backtrack(start: int, path: list, candidates: list) -> None:
    if len(path) == k:  # For combinations of size k
        result.append(path[:])
        return
    
    for i in range(start, len(candidates)):
        # CHOOSE
        path.append(candidates[i])
        
        # EXPLORE (start from i+1 to avoid duplicates)
        backtrack(i + 1, path, candidates)
        
        # UNCHOOSE
        path.pop()
```

---

## Recursion Trees & ASCII Diagrams

### Subsets of [1, 2, 3]

```
                        []
                    /         \
                [1]            []
              /     \        /     \
          [1,2]    [1]    [2]      []
          /  \    /  \   /  \    /  \
     [1,2,3][1,2][1,3][1][2,3][2][3][]
     
     8 leaf nodes = 2³ subsets
```

### Permutations of [1, 2, 3]

```
                        []
                /       |       \
             [1]      [2]      [3]
            /   \    /   \    /   \
         [1,2][1,3][2,1][2,3][3,1][3,2]
          |    |    |    |    |    |
        [123][132][213][231][312][321]
     
     6 leaf nodes = 3! = 6 permutations
```

### N-Queens (4x4) Partial Tree

```
Row 0: Try queen in columns 0-3
           Q . . .    . Q . .    . . Q .    . . . Q
             ↓          ↓          ↓          ↓
Row 1:     Try valid columns (no attacks)
           . . Q .    . . . Q    . Q . .    Q . . .
             ↓          ↓          ↓          ↓
Row 2:     Continue trying valid placements...
           . Q . .    . . . Q    Q . . .    . . Q .
             ↓          ↓          ↓          ↓
Row 3:     Fill remaining valid positions
           . . . Q    Q . . .    . . Q .    . Q . .

Some branches pruned early (invalid placements)
```

### Combination Sum (target=7, candidates=[2,3,6,7])

```
                        []
                    /    |    \    \
                 [2]    [3]   [6]   [7] ✓
                / | \   / \    |
             [2,2][2,3][2,6][3,3][3,6][6,6]✗
              / |   |    |    |
           [222][223][233][236][366]✗
            / |    |      |
         [2222][2223][2233]✗[2367]✗
          / |
       [22222][22223]✗
        /
     [222222]✗
     
     Pruning: Stop when sum > target
     Pruning: Don't revisit smaller candidates (sorted input)
```

---

## Core Patterns

### Pattern 1: Subsets

**Problem:** Generate all subsets of a set

```python
def subsets(nums: list[int]) -> list[list[int]]:
    result: list[list[int]] = []
    
    def backtrack(start: int, path: list[int]) -> None:
        result.append(path[:])
        
        for i in range(start, len(nums)):
            path.append(nums[i])
            backtrack(i + 1, path)
            path.pop()
    
    backtrack(0, [])
    return result
```

**Decision Tree:**
```
nums = [1, 2, 3]

[] → include 1 → [1]
[1] → include 2 → [1,2]
[1,2] → include 3 → [1,2,3]
[1,2] → backtrack → [1]
[1] → include 3 → [1,3]
[1,3] → backtrack → [1]
[1] → backtrack → []
[] → include 2 → [2]
...continues...
```

### Pattern 2: Permutations

**Problem:** Generate all permutations of a set

```python
def permutations(nums: list[int]) -> list[list[int]]:
    result: list[list[int]] = []
    used = [False] * len(nums)
    
    def backtrack(path: list[int]) -> None:
        if len(path) == len(nums):
            result.append(path[:])
            return
        
        for i in range(len(nums)):
            if used[i]:
                continue
            
            path.append(nums[i])
            used[i] = True
            
            backtrack(path)
            
            path.pop()
            used[i] = False
    
    backtrack([])
    return result
```

**Decision Tree:**
```
nums = [1, 2, 3]

[] → pick 1 → [1] → pick 2 → [1,2] → pick 3 → [1,2,3] ✓
                         → pick 3 → [1,3] → pick 2 → [1,3,2] ✓
              → pick 2 → [2] → pick 1 → [2,1] → pick 3 → [2,1,3] ✓
                         → pick 3 → [2,3] → pick 1 → [2,3,1] ✓
              → pick 3 → [3] → pick 1 → [3,1] → pick 2 → [3,1,2] ✓
                         → pick 2 → [3,2] → pick 1 → [3,2,1] ✓
```

### Pattern 3: Combinations

**Problem:** Generate all combinations of k elements

```python
def combinations(n: int, k: int) -> list[list[int]]:
    result: list[list[int]] = []
    
    def backtrack(start: int, path: list[int]) -> None:
        if len(path) == k:
            result.append(path[:])
            return
        
        # Prune: Not enough elements remaining
        for i in range(start, n - k + len(path) + 2):
            path.append(i)
            backtrack(i + 1, path)
            path.pop()
    
    backtrack(1, [])
    return result
```

**Decision Tree:**
```
C(4, 2) - Choose 2 from [1, 2, 3, 4]

[] → 1 → [1] → 2 → [1,2] ✓
              → 3 → [1,3] ✓
              → 4 → [1,4] ✓
     → 2 → [2] → 3 → [2,3] ✓
              → 4 → [2,4] ✓
     → 3 → [3] → 4 → [3,4] ✓
     
Total: C(4,2) = 6 combinations
```

### Pattern 4: Combination Sum

**Problem:** Find combinations that sum to target

```python
def combination_sum(
    candidates: list[int], 
    target: int
) -> list[list[int]]:
    result: list[list[int]] = []
    candidates.sort()  # For pruning
    
    def backtrack(start: int, path: list[int], remaining: int) -> None:
        if remaining == 0:
            result.append(path[:])
            return
        
        for i in range(start, len(candidates)):
            if candidates[i] > remaining:
                break  # PRUNE: sorted, so no larger values work
            
            path.append(candidates[i])
            backtrack(i, path, remaining - candidates[i])  # Can reuse
            path.pop()
    
    backtrack(0, [], target)
    return result
```

**Decision Tree:**
```
candidates = [2, 3, 6, 7], target = 7

[] → 2 → [2] → 2 → [2,2] → 2 → [2,2,2] → 2 → [2,2,2,2] > 7 ✗
                          → 3 → [2,2,3] = 7 ✓
                 → 3 → [2,3] = 5 → 2 → [2,3,2] = 7 ✓
                                  → 3 → [2,3,3] > 7 ✗
         → 3 → [3] → 2 → [3,2] → 2 → [3,2,2] = 7 ✓
                      → 3 → [3,3] > 7 ✗
         → 6 → [6] → 2 → [6,2] > 7 ✗
         → 7 → [7] = 7 ✓
```

### Pattern 5: Word Search

**Problem:** Find if word exists in grid

```python
def exist(board: list[list[str]], word: str) -> bool:
    rows, cols = len(board), len(board[0])
    
    def backtrack(r: int, c: int, idx: int) -> bool:
        if idx == len(word):
            return True
        
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return False
        
        if board[r][c] != word[idx]:
            return False
        
        # CHOOSE
        temp = board[r][c]
        board[r][c] = '#'  # Mark visited
        
        # EXPLORE in 4 directions
        found = (
            backtrack(r + 1, c, idx + 1) or
            backtrack(r - 1, c, idx + 1) or
            backtrack(r, c + 1, idx + 1) or
            backtrack(r, c - 1, idx + 1)
        )
        
        # UNCHOOSE
        board[r][c] = temp  # Restore
        
        return found
    
    for r in range(rows):
        for c in range(cols):
            if backtrack(r, c, 0):
                return True
    
    return False
```

---

## Pruning Strategies

Pruning is the key to making backtracking efficient. Without pruning, backtracking is just brute force.

### Strategy 1: Early Termination

```python
# Stop as soon as solution found
def find_one_solution(path, choices):
    if is_solution(path):
        return path  # Return immediately
    
    for choice in choices:
        if is_valid(choice):
            path.append(choice)
            result = find_one_solution(path, remaining)
            if result:
                return result  # Early return
            path.pop()
    
    return None
```

### Strategy 2: Constraint Checking

```python
# Check constraints BEFORE recursing
def backtrack(path, choices):
    for choice in choices:
        if not satisfies_constraints(path, choice):
            continue  # Don't even try this branch
        
        path.append(choice)
        backtrack(path, remaining_choices)
        path.pop()
```

### Strategy 3: Sorting for Better Pruning

```python
# Sort candidates so we can break early
def combination_sum(candidates, target):
    candidates.sort()  # Sort ascending
    
    def backtrack(start, path, remaining):
        for i in range(start, len(candidates)):
            if candidates[i] > remaining:
                break  # All remaining are larger → stop
            
            path.append(candidates[i])
            backtrack(i, path, remaining - candidates[i])
            path.pop()
```

### Strategy 4: Symmetry Breaking

```python
# Avoid exploring symmetric solutions
def permutations_unique(nums):
    nums.sort()  # Sort to detect duplicates
    
    def backtrack(path, used):
        if len(path) == len(nums):
            result.append(path[:])
            return
        
        for i in range(len(nums)):
            if used[i]:
                continue
            
            # Skip duplicates
            if i > 0 and nums[i] == nums[i-1] and not used[i-1]:
                continue
            
            path.append(nums[i])
            used[i] = True
            backtrack(path, used)
            path.pop()
            used[i] = False
```

### Strategy 5: State Compression

```python
# Use bitmask instead of list for used elements
def permutations_bitmask(nums):
    n = len(nums)
    result = []
    
    def backtrack(path, used_mask):
        if len(path) == n:
            result.append(path[:])
            return
        
        for i in range(n):
            if used_mask & (1 << i):  # Check if bit i is set
                continue
            
            path.append(nums[i])
            backtrack(path, used_mask | (1 << i))  # Set bit i
            path.pop()
    
    backtrack([], 0)
    return result
```

---

## Complexity Analysis

### Time Complexity

```
General: O(b^d) where:
  b = branching factor (number of choices at each step)
  d = depth of tree (number of decisions)

Examples:
  Subsets:     O(2^n) - binary choices (include/exclude)
  Permutations: O(n!) - n choices, then n-1, then n-2...
  N-Queens:    O(n!) - roughly, with pruning much better
  Sudoku:      O(9^(81)) - worst case, but pruning makes it fast
```

### Space Complexity

```
O(d) where d = depth of recursion tree

This is because:
  - Recursion stack depth = d
  - Path array length = d
  - Used array = O(n) but often considered auxiliary

For N-Queens: O(n) space for recursion stack
```

### Pruning Impact

```
Without pruning:
  N-Queens (n=8): Try all 8^8 = 16,777,216 placements
  
With pruning:
  N-Queens (n=8): Only try ~15,720 valid placements
  
  Pruning reduced work by 1000x!
```

---

## Common Mistakes

### 1. Forgetting to Undo

```python
# WRONG: Path is modified but never restored
def backtrack(path, choices):
    for choice in choices:
        path.append(choice)
        backtrack(path, remaining)  # path grows forever!
        # Missing: path.pop()

# RIGHT: Always undo
def backtrack(path, choices):
    for choice in choices:
        path.append(choice)
        backtrack(path, remaining)
        path.pop()  # Restore state
```

### 2. Modifying State Incorrectly

```python
# WRONG: List reference issues
def backtrack(path, choices):
    path.append(choice)
    remaining = choices.copy()  # This modifies the copy!
    remaining.remove(choice)
    backtrack(path, remaining)  # But original choices unchanged

# RIGHT: Use index-based approach
def backtrack(start, path, choices):
    for i in range(start, len(choices)):
        path.append(choices[i])
        backtrack(i + 1, path, choices)  # Don't modify choices
        path.pop()
```

### 3. Not Handling Duplicates

```python
# WRONG: Produces duplicate results
def subsets_with_duplicates(nums):
    result = []
    def backtrack(start, path):
        result.append(path[:])  # Duplicates will appear
        for i in range(start, len(nums)):
            path.append(nums[i])
            backtrack(i + 1, path)
            path.pop()
    backtrack(0, [])
    return result

# RIGHT: Sort and skip duplicates
def subsets_with_duplicates(nums):
    nums.sort()
    result = []
    def backtrack(start, path):
        result.append(path[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i-1]:
                continue  # Skip duplicate
            path.append(nums[i])
            backtrack(i + 1, path)
            path.pop()
    backtrack(0, [])
    return result
```

---

## Summary

| Concept | Description |
|---------|-------------|
| **Backtracking** | DFS + pruning invalid branches |
| **Decision Space** | Set of choices at each state |
| **Choose** | Add element to partial solution |
| **Explore** | Recurse with updated state |
| **Unchoose** | Remove element (undo choice) |
| **Pruning** | Skip invalid branches early |
| **Complexity** | O(b^d) where b=branching, d=depth |

---

## Next Steps

Practice these concepts with hands-on problems in [Problems.md](./Problems.md).

---

*Total estimated time: 1.5 hours*
