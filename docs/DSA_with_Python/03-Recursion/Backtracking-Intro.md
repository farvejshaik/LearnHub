# Backtracking Introduction

> The explore-then-undo pattern: generating subsets, permutations, combinations, and solving constraint satisfaction problems like N-Queens.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./Call-Stack.md) | [Next](./Problems.md)

---

## Table of Contents

1. [What is Backtracking?](#what-is-backtracking)
2. [The Backtracking Pattern](#the-backtracking-pattern)
3. [Subsets](#subsets)
4. [Permutations](#permutations)
5. [Combinations](#combinations)
6. [N-Queens Problem](#n-queens-problem)
7. [Sudoku Solver (Conceptual)](#sudoku-solver-conceptual)
8. [Practice Exercises](#practice-exercises)

---

## What is Backtracking?

Backtracking is a systematic way to explore all possible solutions by **trying a choice**, **exploring further**, and **undoing the choice** if it doesn't lead to a valid solution.

```
Backtracking = Recursion + Undo

Think of it as:
1. Make a choice
2. Recurse to explore consequences
3. If it doesn't work, UNDO the choice
4. Try the next choice
```

### The Key Insight

```
Instead of generating ALL solutions and filtering,
backtracking PRUNES the search space early.

Brute force:    Generate all → Filter valid → O(2ⁿ) or O(n!)
Backtracking:   Explore valid only → Often much faster
```

### When to Use Backtracking

```
✓ Generating all subsets/permutations/combinations
✓ Constraint satisfaction (N-Queens, Sudoku)
✓ Path finding in maze/graph
✓ Optimization problems with constraints
✓ Any problem where you "try something, then undo"
```

---

## The Backtracking Pattern

### Generic Template

```python
def backtrack(state, choices, result):
    if is_solution(state):
        result.append(state[:])  # Record a copy
        return

    for choice in choices:
        if is_valid(state, choice):  # Prune invalid choices
            state.append(choice)          # Explore: make the choice
            backtrack(state, new_choices, result)  # Recurse
            state.pop()                   # Undo: backtrack
```

### The Three Steps

```
Step 1: EXPLORE
  → Add the current choice to state
  → Recurse with the new state

Step 2: BACKTRACK
  → Remove the choice from state
  → Try the next choice

Step 3: BASE CASE
  → When state is a complete solution, record it
```

### ASCII Diagram: Backtracking Tree

```
Backtracking on [1, 2, 3] for subsets:

                        []
                /       |       \
             [1]       [2]      [3]
            /   \       |       /   \
         [1,2] [1,3] [2,3]   [1,3] [2,3]
          /       \       \       \
      [1,2,3] [1,2,3] [1,2,3] [1,2,3]

Note: Some paths are duplicates because we always explore
forward from the current index (not revisiting previous elements).
```

---

## Subsets

Generate all possible subsets (the power set) of a given set.

```
Input:  [1, 2, 3]
Output: [[], [1], [2], [1,2], [3], [1,3], [2,3], [1,2,3]]
```

### Approach 1: Backtracking

```python
def subsets(nums: list[int]) -> list[list[int]]:
    """Generate all subsets using backtracking."""
    result: list[list[int]] = []

    def backtrack(start: int, current: list[int]):
        result.append(current[:])  # Record current subset

        for i in range(start, len(nums)):
            current.append(nums[i])       # Explore
            backtrack(i + 1, current)     # Recurse (next index, not start)
            current.pop()                 # Undo

    backtrack(0, [])
    return result

# Time: O(n · 2ⁿ)  Space: O(n · 2ⁿ)
```

### Dry Run: subsets([1, 2, 3])

```
backtrack(0, [])
├─ result.append([])  → result = [[]]
├─ i=0: append 1 → backtrack(1, [1])
│  ├─ result.append([1])  → result = [[], [1]]
│  ├─ i=1: append 2 → backtrack(2, [1,2])
│  │  ├─ result.append([1,2])  → result = [[], [1], [1,2]]
│  │  ├─ i=2: append 3 → backtrack(3, [1,2,3])
│  │  │  ├─ result.append([1,2,3])  → result = [[], [1], [1,2], [1,2,3]]
│  │  │  └─ return (no more elements)
│  │  └─ pop 3 → backtrack to [1,2]
│  └─ pop 2 → backtrack to [1]
│  └─ i=2: append 3 → backtrack(3, [1,3])
│     ├─ result.append([1,3])  → result = [[], [1], [1,2], [1,2,3], [1,3]]
│     └─ return
│  └─ pop 3 → backtrack to [1]
└─ pop 1 → backtrack to []
└─ i=1: append 2 → backtrack(2, [2])
│  ├─ result.append([2])  → result = [..., [2]]
│  ├─ i=2: append 3 → backtrack(3, [2,3])
│  │  ├─ result.append([2,3])  → result = [..., [2], [2,3]]
│  │  └─ return
│  └─ pop 3 → backtrack to [2]
└─ pop 2 → backtrack to []
└─ i=2: append 3 → backtrack(3, [3])
│  ├─ result.append([3])  → result = [..., [3]]
│  └─ return
└─ pop 3 → backtrack to []

Final result: [[], [1], [1,2], [1,2,3], [1,3], [2], [2,3], [3]]
```

### Approach 2: Iterative

```python
def subsets_iterative(nums: list[int]) -> list[list[int]]:
    """Generate subsets iteratively."""
    result: list[list[int]] = [[]]
    for num in nums:
        result += [subset + [num] for subset in result]
    return result
```

### Approach 3: Bitmask

```python
def subsets_bitmask(nums: list[int]) -> list[list[int]]:
    """Generate subsets using bitmask."""
    n = len(nums)
    result: list[list[int]] = []
    for mask in range(1 << n):
        subset = [nums[i] for i in range(n) if mask & (1 << i)]
        result.append(subset)
    return result
```

---

## Permutations

Generate all possible orderings of a given set.

```
Input:  [1, 2, 3]
Output: [[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]]
```

### Approach 1: Backtracking with Swap

```python
def permutations(nums: list[int]) -> list[list[int]]:
    """Generate all permutations using backtracking."""
    result: list[list[int]] = []

    def backtrack(start: int):
        if start == len(nums):
            result.append(nums[:])
            return

        for i in range(start, len(nums)):
            nums[start], nums[i] = nums[i], nums[start]  # Swap
            backtrack(start + 1)                          # Recurse
            nums[start], nums[i] = nums[i], nums[start]  # Undo swap

    backtrack(0)
    return result

# Time: O(n · n!)  Space: O(n)
```

### Dry Run: permutations([1, 2, 3])

```
backtrack(0, [1,2,3])
├─ i=0: swap(0,0) → [1,2,3]
│  backtrack(1, [1,2,3])
│  ├─ i=1: swap(1,1) → [1,2,3]
│  │  backtrack(2, [1,2,3])
│  │  ├─ i=2: swap(2,2) → [1,2,3]
│  │  │  backtrack(3, [1,2,3]) → append [1,2,3]
│  │  │  undo swap → [1,2,3]
│  │  └─ return
│  │  undo swap → [1,2,3]
│  └─ i=2: swap(1,2) → [1,3,2]
│     backtrack(2, [1,3,2])
│     ├─ i=2: swap(2,2) → [1,3,2]
│     │  backtrack(3, [1,3,2]) → append [1,3,2]
│     │  undo swap → [1,3,2]
│     └─ return
│     undo swap → [1,2,3]
│  └─ return
│  undo swap → [1,2,3]
├─ i=1: swap(0,1) → [2,1,3]
│  backtrack(1, [2,1,3])
│  ├─ ... generates [2,1,3], [2,3,1]
│  └─ undo swap → [1,2,3]
├─ i=2: swap(0,2) → [3,2,1]
│  backtrack(1, [3,2,1])
│  ├─ ... generates [3,1,2], [3,2,1]
│  └─ undo swap → [1,2,3]
└─ return

Final: [[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]]
```

### Approach 2: Backtracking with Used Array

```python
def permutations_used(nums: list[int]) -> list[list[int]]:
    """Generate permutations using a 'used' boolean array."""
    result: list[list[int]] = []
    used = [False] * len(nums)

    def backtrack(current: list[int]):
        if len(current) == len(nums):
            result.append(current[:])
            return

        for i in range(len(nums)):
            if not used[i]:
                used[i] = True
                current.append(nums[i])
                backtrack(current)
                current.pop()
                used[i] = False

    backtrack([])
    return result
```

---

## Combinations

Generate all combinations of k elements from n elements.

```
Input:  n=4, k=2
Output: [[1,2], [1,3], [1,4], [2,3], [2,4], [3,4]]
```

### Backtracking Implementation

```python
def combinations(n: int, k: int) -> list[list[int]]:
    """Generate all combinations of k elements from [1..n]."""
    result: list[list[int]] = []

    def backtrack(start: int, current: list[int]):
        if len(current) == k:
            result.append(current[:])
            return

        # Pruning: not enough elements left
        for i in range(start, n - (k - len(current)) + 2):
            current.append(i)
            backtrack(i + 1, current)
            current.pop()

    backtrack(1, [])
    return result

# Time: O(C(n,k) · k)  Space: O(k)
```

### Dry Run: combinations(4, 2)

```
backtrack(1, [])
├─ i=1: append 1 → backtrack(2, [1])
│  ├─ i=2: append 2 → backtrack(3, [1,2]) → append [1,2]
│  ├─ i=3: append 3 → backtrack(4, [1,3]) → append [1,3]
│  ├─ i=4: append 4 → backtrack(5, [1,4]) → append [1,4]
│  └─ pop 1
├─ i=2: append 2 → backtrack(3, [2])
│  ├─ i=3: append 3 → backtrack(4, [2,3]) → append [2,3]
│  ├─ i=4: append 4 → backtrack(5, [2,4]) → append [2,4]
│  └─ pop 2
├─ i=3: append 3 → backtrack(4, [3])
│  ├─ i=4: append 4 → backtrack(5, [3,4]) → append [3,4]
│  └─ pop 3
└─ return

Result: [[1,2], [1,3], [1,4], [2,3], [2,4], [3,4]]
```

### Combinations with Pruning

```python
def combinations_pruned(n: int, k: int) -> list[list[int]]:
    """Generate combinations with early pruning."""
    result: list[list[int]] = []

    def backtrack(start: int, current: list[int]):
        if len(current) == k:
            result.append(current[:])
            return

        remaining = n - start + 1
        needed = k - len(current)

        if remaining < needed:
            return  # Not enough elements left

        for i in range(start, n - needed + 2):
            current.append(i)
            backtrack(i + 1, current)
            current.pop()

    backtrack(1, [])
    return result
```

---

## N-Queens Problem

Place N queens on an N×N chessboard such that no two queens attack each other.

```
N=4 solution:
  Q . . .
  . . Q .
  . Q . .
  . . . Q

No two queens share:
  - Same row
  - Same column
  - Same diagonal
```

### Backtracking Solution

```python
def solve_n_queens(n: int) -> list[list[str]]:
    """Find all solutions to N-Queens problem."""
    solutions: list[list[str]] = []
    board: list[str] = ['.' * n for _ in range(n)]

    def is_safe(row: int, col: int) -> bool:
        # Check column
        for r in range(row):
            if board[r][col] == 'Q':
                return False

        # Check upper-left diagonal
        r, c = row - 1, col - 1
        while r >= 0 and c >= 0:
            if board[r][c] == 'Q':
                return False
            r -= 1
            c -= 1

        # Check upper-right diagonal
        r, c = row - 1, col + 1
        while r >= 0 and c < n:
            if board[r][c] == 'Q':
                return False
            r -= 1
            c += 1

        return True

    def backtrack(row: int):
        if row == n:
            solutions.append(board[:])
            return

        for col in range(n):
            if is_safe(row, col):
                board[row] = '.' * col + 'Q' + '.' * (n - col - 1)
                backtrack(row + 1)
                board[row] = '.' * n  # Undo

    backtrack(0)
    return solutions

# Time: O(n!)  Space: O(n²)
```

### Dry Run: N-Queens (N=4)

```
backtrack(0):
├─ col=0: Place Q at (0,0)
│  board: ["Q...", "....", "....", "...."]
│  backtrack(1):
│  ├─ col=0: Not safe (same column)
│  ├─ col=1: Not safe (diagonal)
│  ├─ col=2: Safe! Place Q at (1,2)
│  │  board: ["Q...", "..Q.", "....", "...."]
│  │  backtrack(2):
│  │  ├─ col=0: Not safe (column)
│  │  ├─ col=1: Safe! Place Q at (2,1)
│  │  │  board: ["Q...", "..Q.", ".Q..", "...."]
│  │  │  backtrack(3):
│  │  │  ├─ col=0: Not safe
│  │  │  ├─ col=1: Not safe (column)
│  │  │  ├─ col=2: Not safe (diagonal)
│  │  │  ├─ col=3: Safe! Place Q at (3,3)
│  │  │  │  board: ["Q...", "..Q.", ".Q..", "...Q"]
│  │  │  │  backtrack(4) → SOLUTION FOUND! ✓
│  │  │  │  Undo Q at (3,3)
│  │  │  └─ return
│  │  │  Undo Q at (2,1)
│  │  ├─ col=3: Not safe (diagonal)
│  │  └─ return
│  │  Undo Q at (1,2)
│  ├─ col=3: Not safe (diagonal)
│  └─ return
│  Undo Q at (0,0)
├─ col=1: Place Q at (0,1)
│  ... (continues exploring)
│  Finds another solution
├─ col=2: Place Q at (0,2)
│  ... (continues exploring)
│  Finds another solution
└─ col=3: Place Q at (0,3)
   ... (continues exploring)
   Finds another solution

Total solutions for N=4: 2
```

### Optimized: Using Sets

```python
def solve_n_queens_optimized(n: int) -> list[list[str]]:
    """N-Queens with optimized safety checking using sets."""
    solutions: list[list[str]] = []
    board: list[str] = ['.' * n for _ in range(n)]
    cols: set[int] = set()
    diag1: set[int] = set()  # row - col
    diag2: set[int] = set()  # row + col

    def backtrack(row: int):
        if row == n:
            solutions.append(board[:])
            return

        for col in range(n):
            if col in cols or (row - col) in diag1 or (row + col) in diag2:
                continue

            # Place queen
            cols.add(col)
            diag1.add(row - col)
            diag2.add(row + col)
            board[row] = '.' * col + 'Q' + '.' * (n - col - 1)

            backtrack(row + 1)

            # Undo
            cols.remove(col)
            diag1.remove(row - col)
            diag2.remove(row + col)
            board[row] = '.' * n

    backtrack(0)
    return solutions

# Time: O(n!)  Space: O(n)
```

### N-Queens Visualization

```
N=4, trying to place queens row by row:

Row 0: Try col=0
  Q . . .       ✗ No safe spot in row 1
  . . . .

Row 0: Try col=1
  . Q . .       ✗ No safe spot in row 2
  . . . .
  . . . .
  . . . .

Row 0: Try col=2
  . . Q .       ✓ Place at (1,0)
  . . . .
  . . . .
  . . . .

  . . Q .       ✓ Place at (2,1)
  Q . . .
  . . . .
  . . . .

  . . Q .       ✓ Place at (3,3)
  Q . . .
  . Q . .
  . . . Q       SOLUTION! ✓

  Q . . .
  . . Q .
  . Q . .
  . . . Q
```

---

## Sudoku Solver (Conceptual)

The backtracking pattern also applies to Sudoku:

```python
def solve_sudoku(board: list[list[str]]) -> bool:
    """Solve Sudoku using backtracking."""
    empty = find_empty(board)
    if not empty:
        return True  # No empty cells → solved!

    row, col = empty

    for num in range(1, 10):
        if is_valid(board, row, col, num):
            board[row][col] = str(num)

            if solve_sudoku(board):
                return True

            board[row][col] = '.'  # Undo

    return False  # No valid number → backtrack
```

### Sudoku Backtracking Visualization

```
Initial:                    After placing 5 at (0,0):
5 3 . | . 7 . | . . .      5 3 4 | . 7 . | . . .
6 . . | 1 9 5 | . . .      6 . . | 1 9 5 | . . .
. 9 8 | . . . | . 6 .      . 9 8 | . . . | . 6 .
------+-------+------      ------+-------+------
8 . . | . 6 . | . . 3      8 . . | . 6 . | . . 3
4 . . | 8 . 3 | . . 1      4 . . | 8 . 3 | . . 1
7 . . | . 2 . | . . 6      7 . . | . 2 . | . . 6
------+-------+------      ------+-------+------
. 6 . | . . . | 2 8 .      . 6 . | . . . | 2 8 .
. . . | 4 1 9 | . . 5      . . . | 4 1 9 | . . 5
. . . | . 8 . | . 7 9      . . . | . 8 . | . 7 9

Try each number 1-9 in empty cell
Check row, column, and 3×3 box constraints
If valid, place and recurse
If no valid number, backtrack
```

---

## Practice Exercises

### Exercise 1: Subset Sum

```python
def subset_sum(nums: list[int], target: int) -> list[list[int]]:
    """Find all subsets that sum to target."""
    result: list[list[int]] = []

    def backtrack(start: int, current: list[int], remaining: int):
        if remaining == 0:
            result.append(current[:])
            return
        if remaining < 0:
            return

        for i in range(start, len(nums)):
            current.append(nums[i])
            backtrack(i + 1, current, remaining - nums[i])
            current.pop()

    backtrack(0, [], target)
    return result
```

### Exercise 2: Letter Combinations of Phone Number

```python
def letter_combinations(digits: str) -> list[str]:
    """Generate all letter combinations from phone keypad."""
    if not digits:
        return []

    phone = {
        '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
        '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'
    }
    result: list[str] = []

    def backtrack(index: int, current: str):
        if index == len(digits):
            result.append(current)
            return
        for letter in phone[digits[index]]:
            backtrack(index + 1, current + letter)

    backtrack(0, "")
    return result
```

### Exercise 3: Generate Parentheses

```python
def generate_parentheses(n: int) -> list[str]:
    """Generate all valid parentheses combinations."""
    result: list[str] = []

    def backtrack(current: str, open_count: int, close_count: int):
        if len(current) == 2 * n:
            result.append(current)
            return
        if open_count < n:
            backtrack(current + '(', open_count + 1, close_count)
        if close_count < open_count:
            backtrack(current + ')', open_count, close_count + 1)

    backtrack("", 0, 0)
    return result
```

### Exercise 4: Word Search

```python
def exist(board: list[list[str]], word: str) -> bool:
    """Find if word exists in board using backtracking."""
    rows, cols = len(board), len(board[0])

    def backtrack(row: int, col: int, index: int) -> bool:
        if index == len(word):
            return True
        if row < 0 or row >= rows or col < 0 or col >= cols:
            return False
        if board[row][col] != word[index]:
            return False

        temp = board[row][col]
        board[row][col] = '#'  # Mark visited

        found = (backtrack(row + 1, col, index + 1) or
                 backtrack(row - 1, col, index + 1) or
                 backtrack(row, col + 1, index + 1) or
                 backtrack(row, col - 1, index + 1))

        board[row][col] = temp  # Undo
        return found

    for r in range(rows):
        for c in range(cols):
            if backtrack(r, c, 0):
                return True
    return False
```

### Exercise 5: Palindrome Partitioning

```python
def partition(s: str) -> list[list[str]]:
    """Partition string such that all substrings are palindromes."""
    result: list[list[str]] = []

    def is_palindrome(left: int, right: int) -> bool:
        while left < right:
            if s[left] != s[right]:
                return False
            left += 1
            right -= 1
        return True

    def backtrack(start: int, current: list[str]):
        if start == len(s):
            result.append(current[:])
            return

        for end in range(start, len(s)):
            if is_palindrome(start, end):
                current.append(s[start:end + 1])
                backtrack(end + 1, current)
                current.pop()

    backtrack(0, [])
    return result
```

---

## Summary

| Problem | Time | Space | Key Technique |
|---------|------|-------|---------------|
| Subsets | O(n · 2ⁿ) | O(n) | Include/exclude each element |
| Permutations | O(n · n!) | O(n) | Swap or used array |
| Combinations | O(C(n,k) · k) | O(k) | Start index + pruning |
| N-Queens | O(n!) | O(n) | Row-by-row + constraint checking |
| Sudoku | O(9^(empty)) | O(empty²) | Try 1-9 + backtrack |

### The Backtracking Pattern

```
1. Choose → Add element to current solution
2. Explore → Recurse to build on current choice
3. Undo   → Remove element, try next choice
4. Record → When complete, save a copy of solution
```

---

*Next: [Problems.md](./Problems.md) — 9 practice problems with solutions.*
