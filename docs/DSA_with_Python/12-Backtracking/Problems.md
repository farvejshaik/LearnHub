# Backtracking: Problems

> 8 problems from Easy to Hard to master backtracking patterns.

**Phase:** 4/5 - Algorithms/Advanced | **Time:** 2.5h

[Back to Index](../README.md) | [Previous](./Theory.md) | [Next](../13-Bit-Manipulation/README.md)

---

## Table of Contents

### Easy (2)
1. [Subsets](#1-subsets)
2. [Combination Sum](#2-combination-sum)

### Medium (4)
3. [Permutations](#3-permutations)
4. [Permutations II (Duplicates)](#4-permutations-ii)
5. [Combination Sum II](#5-combination-sum-ii)
6. [Word Search](#6-word-search)

### Hard (2)
7. [N-Queens](#7-n-queens)
8. [Sudoku Solver](#8-sudoku-solver)

---

## Easy

### 1. Subsets

> Generate all subsets (power set) of a set of distinct integers.

**Pattern:** Subsets (include/exclude)

```python
def subsets(nums: list[int]) -> list[list[int]]:
    """
    Generate all subsets of distinct integers.
    
    Args:
        nums: Distinct integers
    
    Returns:
        List of all subsets
    
    Time: O(n * 2^n)
    Space: O(n) recursion depth
    """
    result: list[list[int]] = []
    
    def backtrack(start: int, path: list[int]) -> None:
        result.append(path[:])
        
        for i in range(start, len(nums)):
            path.append(nums[i])
            backtrack(i + 1, path)
            path.pop()
    
    backtrack(0, [])
    return result


# Example
print(subsets([1, 2, 3]))
# Output: [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
```

**Recursion Tree:**
```
                    []
                /   |   \
             [1]   [2]   [3]
            / \     |      |
         [1,2][1,3][2,3]  []
          |
       [1,2,3]
```

### 2. Combination Sum

> Find all unique combinations where candidates sum to target (reuse allowed).

**Pattern:** Combination Sum (with repetition)

```python
def combination_sum(
    candidates: list[int], 
    target: int
) -> list[list[int]]:
    """
    Find combinations that sum to target (reuse allowed).
    
    Args:
        candidates: Candidate numbers (distinct)
        target: Target sum
    
    Returns:
        All unique combinations
    
    Time: O(n^(target/min))
    Space: O(target/min) recursion depth
    """
    result: list[list[int]] = []
    candidates.sort()  # For pruning
    
    def backtrack(
        start: int, 
        path: list[int], 
        remaining: int
    ) -> None:
        if remaining == 0:
            result.append(path[:])
            return
        
        for i in range(start, len(candidates)):
            if candidates[i] > remaining:
                break  # PRUNE: sorted, no larger values work
            
            path.append(candidates[i])
            backtrack(i, path, remaining - candidates[i])  # Can reuse
            path.pop()
    
    backtrack(0, [], target)
    return result


# Example
print(combination_sum([2, 3, 6, 7], 7))
# Output: [[2, 2, 3], [7]]
```

**Pruning Visualization:**
```
candidates = [2, 3, 6, 7], target = 7

[] → 2 → [2] → 2 → [2,2] → 2 → [2,2,2] → 2 → [2,2,2,2] > 7 ✗
                          → 3 → [2,2,3] = 7 ✓
                          → 6 → [2,2,6] > 7 ✗
                          → 7 → [2,2,7] > 7 ✗
                 → 3 → [2,3] = 5 → 2 → [2,3,2] = 7 ✓
                                  → 3 → [2,3,3] > 7 ✗
                                  → 6 → [2,3,6] > 7 ✗
                                  → 7 → [2,3,7] > 7 ✗
                 → 6 → [2,6] > 7 ✗
                 → 7 → [2,7] > 7 ✗
         → 3 → [3] → 3 → [3,3] > 7 ✗
                 → 6 → [3,6] > 7 ✗
                 → 7 → [3,7] > 7 ✗
         → 6 → [6] → 6 → [6,6] > 7 ✗
                 → 7 → [6,7] > 7 ✗
         → 7 → [7] = 7 ✓
```

---

## Medium

### 3. Permutations

> Return all permutations of distinct integers.

**Pattern:** Permutations (use tracking)

```python
def permutations(nums: list[int]) -> list[list[int]]:
    """
    Generate all permutations of distinct integers.
    
    Args:
        nums: Distinct integers
    
    Returns:
        All permutations
    
    Time: O(n * n!)
    Space: O(n) recursion depth
    """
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


# Example
print(permutations([1, 2, 3]))
# Output: [[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]]
```

**Recursion Tree:**
```
                    []
            /       |       \
         [1]      [2]      [3]
        /   \    /   \    /   \
     [1,2][1,3][2,1][2,3][3,1][3,2]
      |    |    |    |    |    |
    [123][132][213][231][312][321]
```

### 4. Permutations II

> Return all unique permutations (input may contain duplicates).

**Pattern:** Permutations with duplicate skipping

```python
def permutations_unique(nums: list[int]) -> list[list[int]]:
    """
    Generate all unique permutations.
    
    Args:
        nums: Integers (may contain duplicates)
    
    Returns:
        All unique permutations
    
    Time: O(n * n!)
    Space: O(n) recursion depth
    """
    result: list[list[int]] = []
    nums.sort()  # Sort to detect duplicates
    used = [False] * len(nums)
    
    def backtrack(path: list[int]) -> None:
        if len(path) == len(nums):
            result.append(path[:])
            return
        
        for i in range(len(nums)):
            if used[i]:
                continue
            
            # Skip duplicates
            if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]:
                continue
            
            path.append(nums[i])
            used[i] = True
            
            backtrack(path)
            
            path.pop()
            used[i] = False
    
    backtrack([])
    return result


# Example
print(permutations_unique([1, 1, 2]))
# Output: [[1,1,2], [1,2,1], [2,1,1]]
```

**Duplicate Skipping Logic:**
```
nums = [1, 1, 2], sorted

i=0: nums[0]=1, used[-1]=False → Try
i=1: nums[1]=1, nums[0]=1 and used[0]=False → Skip!
i=2: nums[2]=2 → Try

Why skip when previous equal is NOT used?
  → Because [1,1,2] would be generated twice
  → Once with first 1, once with second 1
  → Only keep one by skipping when previous is unused
```

### 5. Combination Sum II

> Find combinations that sum to target (no reuse, handle duplicates).

**Pattern:** Combination with deduplication

```python
def combination_sum2(
    candidates: list[int], 
    target: int
) -> list[list[int]]:
    """
    Find combinations summing to target (no reuse, unique).
    
    Args:
        candidates: Candidate numbers (may have duplicates)
        target: Target sum
    
    Returns:
        All unique combinations
    
    Time: O(2^n)
    Space: O(target) recursion depth
    """
    result: list[list[int]] = []
    candidates.sort()
    
    def backtrack(
        start: int, 
        path: list[int], 
        remaining: int
    ) -> None:
        if remaining == 0:
            result.append(path[:])
            return
        
        for i in range(start, len(candidates)):
            # Skip duplicates at same level
            if i > start and candidates[i] == candidates[i - 1]:
                continue
            
            if candidates[i] > remaining:
                break  # PRUNE
            
            path.append(candidates[i])
            backtrack(i + 1, path, remaining - candidates[i])  # No reuse
            path.pop()
    
    backtrack(0, [], target)
    return result


# Example
print(combination_sum2([10, 1, 2, 7, 6, 1, 5], 8))
# Output: [[1,1,6], [1,2,5], [1,7], [2,6]]
```

**Duplicate Handling:**
```
candidates = [10, 1, 2, 7, 6, 1, 5], sorted → [1, 1, 2, 5, 6, 7, 10]

At level 0:
  i=0: candidates[0]=1 → explore
  i=1: candidates[1]=1, candidates[0]=1, i > start → skip duplicate
  
  This prevents [[1,2,5], [1,2,5]] from appearing twice
```

### 6. Word Search

> Find if a word exists in a 2D grid (can go in 4 directions).

**Pattern:** Grid backtracking

```python
def exist(board: list[list[str]], word: str) -> bool:
    """
    Search for word in 2D grid.
    
    Args:
        board: 2D grid of characters
        word: Word to search for
    
    Returns:
        True if word exists in grid
    
    Time: O(m * n * 4^l) where l = word length
    Space: O(l) recursion depth
    """
    if not board or not board[0]:
        return False
    
    rows, cols = len(board), len(board[0])
    
    def backtrack(r: int, c: int, idx: int) -> bool:
        if idx == len(word):
            return True
        
        if (
            r < 0 or r >= rows or 
            c < 0 or c >= cols or
            board[r][c] != word[idx]
        ):
            return False
        
        # CHOOSE: Mark cell as visited
        temp = board[r][c]
        board[r][c] = '#'
        
        # EXPLORE: Try all 4 directions
        found = (
            backtrack(r + 1, c, idx + 1) or  # Down
            backtrack(r - 1, c, idx + 1) or  # Up
            backtrack(r, c + 1, idx + 1) or  # Right
            backtrack(r, c - 1, idx + 1)     # Left
        )
        
        # UNCHOOSE: Restore cell
        board[r][c] = temp
        
        return found
    
    # Try starting from each cell
    for r in range(rows):
        for c in range(cols):
            if backtrack(r, c, 0):
                return True
    
    return False


# Example
board = [
    ['A', 'B', 'C', 'E'],
    ['S', 'F', 'C', 'S'],
    ['A', 'D', 'E', 'E']
]
print(exist(board, "ABCCED"))  # True
print(exist(board, "SEE"))     # True
print(exist(board, "ABCB"))    # False
```

**Grid Traversal:**
```
Board:                Word: "ABCCED"
A B C E
S F C S
A D E E

Path for "ABCCED":
(0,0)→(0,1)→(0,2)→(1,2)→(2,2)→(2,1)
  A  →  B  →  C  →  C  →  E  →  D ✓

Backtracking process:
  Try A at (0,0) → mark visited
    Try B at (0,1) → mark visited
      Try C at (0,2) → mark visited
        Try C at (1,2) → mark visited
          Try E at (2,2) → mark visited
            Try D at (2,1) → word complete! ✓
            Undo D
          Undo E
        Undo C
      Try other directions... fail
    Undo C
  Undo B
Undo A
```

---

## Hard

### 7. N-Queens

> Place n queens on n×n chessboard so no two queens attack each other.

**Pattern:** Constraint satisfaction

```python
def solve_n_queens(n: int) -> list[list[str]]:
    """
    Solve N-Queens problem.
    
    Args:
        n: Board size
    
    Returns:
        All valid board configurations
    
    Time: O(n!)
    Space: O(n²) for board
    """
    result: list[list[str]] = []
    board = [['.' for _ in range(n)] for _ in range(n)]
    
    def is_safe(row: int, col: int) -> bool:
        # Check column above
        for i in range(row):
            if board[i][col] == 'Q':
                return False
        
        # Check diagonal up-left
        i, j = row - 1, col - 1
        while i >= 0 and j >= 0:
            if board[i][j] == 'Q':
                return False
            i -= 1
            j -= 1
        
        # Check diagonal up-right
        i, j = row - 1, col + 1
        while i >= 0 and j < n:
            if board[i][j] == 'Q':
                return False
            i -= 1
            j += 1
        
        return True
    
    def backtrack(row: int) -> None:
        if row == n:
            result.append([''.join(r) for r in board])
            return
        
        for col in range(n):
            if not is_safe(row, col):
                continue
            
            # CHOOSE
            board[row][col] = 'Q'
            
            # EXPLORE
            backtrack(row + 1)
            
            # UNCHOOSE
            board[row][col] = '.'
    
    backtrack(0)
    return result


# Example
for solution in solve_n_queens(4):
    for row in solution:
        print(row)
    print()
# Output:
# .Q..
# ...Q
# Q...
# ..Q.
#
# ..Q.
# Q...
# ...Q
# .Q..
```

**Optimization: Using Sets**

```python
def solve_n_queens_optimized(n: int) -> list[list[str]]:
    """Optimized N-Queens using sets for O(1) safety checks."""
    result: list[list[str]] = []
    board = [['.' for _ in range(n)] for _ in range(n)]
    
    # Track occupied columns and diagonals
    cols = set()
    diag1 = set()  # row - col (same for all cells on diagonal)
    diag2 = set()  # row + col (same for all cells on diagonal)
    
    def backtrack(row: int) -> None:
        if row == n:
            result.append([''.join(r) for r in board])
            return
        
        for col in range(n):
            if col in cols or (row - col) in diag1 or (row + col) in diag2:
                continue
            
            # CHOOSE
            board[row][col] = 'Q'
            cols.add(col)
            diag1.add(row - col)
            diag2.add(row + col)
            
            # EXPLORE
            backtrack(row + 1)
            
            # UNCHOOSE
            board[row][col] = '.'
            cols.remove(col)
            diag1.remove(row - col)
            diag2.remove(row + col)
    
    backtrack(0)
    return result
```

**Visual for 4-Queens:**
```
Board state when placing queens row by row:

Row 0: Try col 0
  Q . . .
  . . . .
  . . . .
  . . . .

Row 1: Col 0 blocked (column), col 1 blocked (diagonal)
  Q . . .
  . . Q .  ← Only col 2 is safe
  . . . .
  . . . .

Row 2: Col 0 blocked, col 1 blocked (diagonal from row 0)
  Q . . .
  . . Q .
  . . . .  ← No safe column! Backtrack
  . . . .

Row 0: Try col 1
  . Q . .
  . . . .
  . . . .
  . . . .

Row 1: Col 0 safe!
  . Q . .
  Q . . .
  . . . .
  . . . .

Row 2: Col 2 safe!
  . Q . .
  Q . . .
  . . Q .
  . . . .

Row 3: Col 3 safe!
  . Q . .
  Q . . .
  . . Q .
  . . . Q  ← Solution found!
```

### 8. Sudoku Solver

> Solve a 9×9 Sudoku puzzle.

**Pattern:** Constraint satisfaction with backtracking

```python
def solve_sudoku(board: list[list[str]]) -> None:
    """
    Solve Sudoku puzzle in-place.
    
    Args:
        board: 9x9 Sudoku board with '.' for empty cells
    
    Modifies board in-place
    
    Time: O(9^(empty cells)) worst case
    Space: O(1) additional
    """
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]
    
    # Initialize sets with existing numbers
    for r in range(9):
        for c in range(9):
            if board[r][c] != '.':
                num = board[r][c]
                rows[r].add(num)
                cols[c].add(num)
                box_idx = (r // 3) * 3 + c // 3
                boxes[box_idx].add(num)
    
    def is_safe(r: int, c: int, num: str) -> bool:
        box_idx = (r // 3) * 3 + c // 3
        return (
            num not in rows[r] and
            num not in cols[c] and
            num not in boxes[box_idx]
        )
    
    def place_number(r: int, c: int, num: str) -> None:
        board[r][c] = num
        rows[r].add(num)
        cols[c].add(num)
        boxes[(r // 3) * 3 + c // 3].add(num)
    
    def remove_number(r: int, c: int, num: str) -> None:
        board[r][c] = '.'
        rows[r].remove(num)
        cols[c].remove(num)
        boxes[(r // 3) * 3 + c // 3].remove(num)
    
    def backtrack() -> bool:
        # Find next empty cell
        for r in range(9):
            for c in range(9):
                if board[r][c] == '.':
                    # Try all numbers
                    for num in '123456789':
                        if is_safe(r, c, num):
                            # CHOOSE
                            place_number(r, c, num)
                            
                            # EXPLORE
                            if backtrack():
                                return True
                            
                            # UNCHOOSE
                            remove_number(r, c, num)
                    
                    return False  # No valid number found
        
        return True  # No empty cells → solved!
    
    backtrack()


# Example
board = [
    ['5', '3', '.', '.', '7', '.', '.', '.', '.'],
    ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
    ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
    ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
    ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
    ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
    ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
    ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
    ['.', '.', '.', '.', '8', '.', '.', '7', '9']
]

solve_sudoku(board)
for row in board:
    print(row)
# Output:
# ['5', '3', '4', '6', '7', '8', '9', '1', '2']
# ['6', '7', '2', '1', '9', '5', '3', '4', '8']
# ['1', '9', '8', '3', '4', '2', '5', '6', '7']
# ['8', '5', '9', '7', '6', '1', '4', '2', '3']
# ['4', '2', '6', '8', '5', '3', '7', '9', '1']
# ['7', '1', '3', '9', '2', '4', '8', '5', '6']
# ['9', '6', '1', '5', '3', '7', '2', '8', '4']
# ['2', '8', '7', '4', '1', '9', '6', '3', '5']
# ['3', '4', '5', '2', '8', '6', '1', '7', '9']
```

**Constraint Checking:**
```
Sudoku Rule: Each row, column, and 3×3 box contains 1-9

For cell (r, c):
  Row constraint:    No duplicate in row r
  Column constraint: No duplicate in column c
  Box constraint:    No duplicate in box (r//3, c//3)

Using sets for O(1) lookup:
  rows[r]    = set of numbers in row r
  cols[c]    = set of numbers in column c
  boxes[b]   = set of numbers in box b

Box index formula: (r // 3) * 3 + c // 3

Example for cell (4, 5):
  box_idx = (4 // 3) * 3 + 5 // 3 = 1 * 3 + 1 = 4
  Check boxes[4] (middle box)
```

---

## Summary

| # | Problem | Pattern | Difficulty |
|---|---------|---------|------------|
| 1 | Subsets | Include/Exclude | Easy |
| 2 | Combination Sum | Combination + Reuse | Easy |
| 3 | Permutations | Use Tracking | Medium |
| 4 | Permutations II | Duplicate Skipping | Medium |
| 5 | Combination Sum II | Deduplication | Medium |
| 6 | Word Search | Grid Backtracking | Medium |
| 7 | N-Queens | Constraint Satisfaction | Hard |
| 8 | Sudoku Solver | Constraint + Sets | Hard |

---

## Next Steps

Continue to [13-Bit-Manipulation](../13-Bit-Manipulation/README.md) for bit-level operations.

---

*Total estimated time: 2.5 hours*
