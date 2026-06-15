# Recursion Problems

> 9 curated problems organized by difficulty with brute force and optimal solutions.

**Phase:** 2 - Linear Structures | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Backtracking-Intro.md) | [Next](./README.md)

---

## Table of Contents

1. [Easy Problems](#easy-problems)
   - [1. Factorial](#1-factorial)
   - [2. Power of Two](#2-power-of-two)
   - [3. Reverse String](#3-reverse-string)
2. [Medium Problems](#medium-problems)
   - [4. Fibonacci Number](#4-fibonacci-number)
   - [5. Subsets](#5-subsets)
   - [6. Generate Parentheses](#6-generate-parentheses)
   - [7. Combination Sum](#7-combination-sum)
3. [Hard Problems](#hard-problems)
   - [8. N-Queens](#8-n-queens)
   - [9. Word Search](#9-word-search)

---

## Easy Problems

### 1. Factorial

**Problem:** Calculate n! (n factorial).

```
Input:  5
Output: 120

Input:  0
Output: 1
```

#### Brute Force: Iterative

```python
def factorial(n: int) -> int:
    """Calculate factorial iteratively."""
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

# Time: O(n)  Space: O(1)
```

#### Optimal: Recursive

```python
def factorial(n: int) -> int:
    """Calculate factorial recursively."""
    if n <= 1:
        return 1
    return n * factorial(n - 1)

# Time: O(n)  Space: O(n) — recursion stack
```

#### Dry Run

```
factorial(5)
= 5 * factorial(4)
= 5 * (4 * factorial(3))
= 5 * (4 * (3 * factorial(2)))
= 5 * (4 * (3 * (2 * factorial(1))))
= 5 * (4 * (3 * (2 * 1)))
= 5 * (4 * (3 * 2))
= 5 * (4 * 6)
= 5 * 24
= 120
```

---

### 2. Power of Two

**Problem:** Determine if n is a power of two.

```
Input:  16  → true (2⁴)
Input:  1   → true (2⁰)
Input:  3   → false
```

#### Brute Force: Division

```python
def is_power_of_two(n: int) -> bool:
    """Check if n is power of two by repeated division."""
    if n <= 0:
        return False
    while n % 2 == 0:
        n //= 2
    return n == 1

# Time: O(log n)  Space: O(1)
```

#### Optimal: Bit Manipulation

```python
def is_power_of_two(n: int) -> bool:
    """Check if n is power of two using bit manipulation."""
    return n > 0 and (n & (n - 1)) == 0

# Time: O(1)  Space: O(1)
# Power of two has exactly one bit set: 1000
# n - 1 has all bits set below it:      0111
# AND of these is always 0
```

#### Recursive Solution

```python
def is_power_of_two(n: int) -> bool:
    """Recursive check for power of two."""
    if n <= 0:
        return False
    if n == 1:
        return True
    if n % 2 != 0:
        return False
    return is_power_of_two(n // 2)

# Time: O(log n)  Space: O(log n)
```

---

### 3. Reverse String

**Problem:** Reverse a string in-place using recursion.

```
Input:  ["h","e","l","l","o"]
Output: ["o","l","l","e","h"]
```

#### Brute Force: Create New String

```python
def reverse_string(s: list[str]) -> None:
    """Reverse by creating new string."""
    s[:] = s[::-1]

# Time: O(n)  Space: O(n)
```

#### Optimal: Recursive Swap

```python
def reverse_string(s: list[str]) -> None:
    """Reverse in-place using recursive swap."""
    def helper(left: int, right: int):
        if left >= right:
            return
        s[left], s[right] = s[right], s[left]
        helper(left + 1, right - 1)

    helper(0, len(s) - 1)

# Time: O(n)  Space: O(n) — recursion stack
```

#### Dry Run

```
s = ['h', 'e', 'l', 'l', 'o']

helper(0, 4):
  swap s[0] and s[4] → ['o', 'e', 'l', 'l', 'h']
  helper(1, 3):
    swap s[1] and s[3] → ['o', 'l', 'l', 'e', 'h']
    helper(2, 2):
      left == right → return
    return
  return

Result: ['o', 'l', 'l', 'e', 'h']
```

---

## Medium Problems

### 4. Fibonacci Number

**Problem:** Calculate the nth Fibonacci number.

```
Input:  4  → 3 (0, 1, 1, 2, 3)
Input:  10 → 55
```

#### Brute Force: Naive Recursion

```python
def fib(n: int) -> int:
    """Naive recursive Fibonacci."""
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

# Time: O(2ⁿ)  Space: O(n) — very slow!
```

#### Optimal: Memoization

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n: int) -> int:
    """Fibonacci with memoization."""
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

# Time: O(n)  Space: O(n)
```

#### Space-Optimized Iterative

```python
def fib(n: int) -> int:
    """Space-optimized Fibonacci."""
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b

# Time: O(n)  Space: O(1)
```

#### Comparison

```
n=40:
  Naive:        ~331 million operations
  Memoized:     40 operations
  Iterative:    40 operations

n=50:
  Naive:        ~2.5 × 10¹⁰ operations (very slow!)
  Memoized:     50 operations
  Iterative:    50 operations
```

---

### 5. Subsets

**Problem:** Generate all subsets of a given set of distinct integers.

```
Input:  [1, 2, 3]
Output: [[], [1], [2], [1,2], [3], [1,3], [2,3], [1,2,3]]
```

#### Brute Force: Bitmask

```python
def subsets(nums: list[int]) -> list[list[int]]:
    """Generate subsets using bitmask."""
    n = len(nums)
    result: list[list[int]] = []
    for mask in range(1 << n):
        subset = [nums[i] for i in range(n) if mask & (1 << i)]
        result.append(subset)
    return result

# Time: O(n · 2ⁿ)  Space: O(n · 2ⁿ)
```

#### Optimal: Backtracking

```python
def subsets(nums: list[int]) -> list[list[int]]:
    """Generate subsets using backtracking."""
    result: list[list[int]] = []

    def backtrack(start: int, current: list[int]):
        result.append(current[:])
        for i in range(start, len(nums)):
            current.append(nums[i])
            backtrack(i + 1, current)
            current.pop()

    backtrack(0, [])
    return result

# Time: O(n · 2ⁿ)  Space: O(n)
```

#### Dry Run

```
backtrack(0, [])
├─ result.append([])
├─ i=0: append 1 → backtrack(1, [1])
│  ├─ result.append([1])
│  ├─ i=1: append 2 → backtrack(2, [1,2])
│  │  ├─ result.append([1,2])
│  │  ├─ i=2: append 3 → backtrack(3, [1,2,3])
│  │  │  ├─ result.append([1,2,3])
│  │  │  └─ return
│  │  └─ pop 3
│  └─ pop 2
│  └─ i=2: append 3 → backtrack(3, [1,3])
│     ├─ result.append([1,3])
│     └─ return
│  └─ pop 3
└─ pop 1
└─ i=1: append 2 → backtrack(2, [2])
│  ├─ result.append([2])
│  ├─ i=2: append 3 → backtrack(3, [2,3])
│  │  ├─ result.append([2,3])
│  │  └─ return
│  └─ pop 3
└─ pop 2
└─ i=2: append 3 → backtrack(3, [3])
   ├─ result.append([3])
   └─ return

Result: [[], [1], [1,2], [1,2,3], [1,3], [2], [2,3], [3]]
```

---

### 6. Generate Parentheses

**Problem:** Generate all valid combinations of n pairs of parentheses.

```
Input:  3
Output: ["((()))", "(()())", "(())()", "()(())", "()()()"]
```

#### Backtracking Solution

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

# Time: O(4ⁿ / √n)  Space: O(n)
```

#### Dry Run: n=2

```
backtrack("", 0, 0):
├─ open < 2: backtrack("(", 1, 0)
│  ├─ open < 2: backtrack("((", 2, 0)
│  │  ├─ open not < 2
│  │  ├─ close < open: backtrack("(()", 2, 1)
│  │  │  ├─ open not < 2
│  │  │  ├─ close < open: backtrack("(())", 2, 2)
│  │  │  │  ├─ length == 4 → append "(())"
│  │  │  │  └─ return
│  │  │  └─ return
│  │  └─ return
│  ├─ close < open: backtrack("()", 1, 1)
│  │  ├─ open < 2: backtrack("()(", 2, 1)
│  │  │  ├─ open not < 2
│  │  │  ├─ close < open: backtrack("()()", 2, 2)
│  │  │  │  ├─ length == 4 → append "()()"
│  │  │  │  └─ return
│  │  │  └─ return
│  │  └─ return
│  └─ return
└─ return

Result: ["(())", "()()"]
```

---

### 7. Combination Sum

**Problem:** Find all unique combinations where candidates sum to target (candidates can be reused).

```
Input:  candidates = [2,3,6,7], target = 7
Output: [[2,2,3], [7]]

Input:  candidates = [2,3,5], target = 8
Output: [[2,2,2,2], [2,3,3], [3,5]]
```

#### Backtracking Solution

```python
def combination_sum(candidates: list[int], target: int) -> list[list[int]]:
    """Find all combinations that sum to target (reuse allowed)."""
    result: list[list[int]] = []
    candidates.sort()

    def backtrack(start: int, current: list[int], remaining: int):
        if remaining == 0:
            result.append(current[:])
            return
        if remaining < 0:
            return

        for i in range(start, len(candidates)):
            if candidates[i] > remaining:
                break  # Pruning
            current.append(candidates[i])
            backtrack(i, current, remaining - candidates[i])  # i, not i+1 (reuse)
            current.pop()

    backtrack(0, [], target)
    return result

# Time: O(n^(target/min))  Space: O(target/min)
```

#### Dry Run

```
candidates = [2,3,6,7], target = 7

backtrack(0, [], 7):
├─ i=0 (val=2): append 2 → backtrack(0, [2], 5)
│  ├─ i=0 (val=2): append 2 → backtrack(0, [2,2], 3)
│  │  ├─ i=0 (val=2): append 2 → backtrack(0, [2,2,2], 1)
│  │  │  └─ no candidates ≤ 1
│  │  ├─ i=1 (val=3): append 3 → backtrack(1, [2,2,3], 0)
│  │  │  ├─ remaining == 0 → append [2,2,3] ✓
│  │  │  └─ return
│  │  └─ return
│  ├─ i=1 (val=3): append 3 → backtrack(1, [2,3], 2)
│  │  └─ no candidates ≤ 2 that start from index 1
│  └─ return
├─ i=1 (val=3): append 3 → backtrack(1, [3], 4)
│  ├─ i=1 (val=3): append 3 → backtrack(1, [3,3], 1)
│  │  └─ no candidates ≤ 1
│  └─ return
├─ i=2 (val=6): append 6 → backtrack(2, [6], 1)
│  └─ no candidates ≤ 1
├─ i=3 (val=7): append 7 → backtrack(3, [7], 0)
│  ├─ remaining == 0 → append [7] ✓
│  └─ return
└─ return

Result: [[2,2,3], [7]]
```

---

## Hard Problems

### 8. N-Queens

**Problem:** Place n queens on an n×n chessboard so no two queens attack each other.

```
Input:  4
Output: [
  [".Q..","...Q","Q...","..Q."],
  ["..Q.","Q...","...Q",".Q.."]
]
```

#### Backtracking Solution

```python
def solve_n_queens(n: int) -> list[list[str]]:
    """Find all N-Queens solutions."""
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

            cols.add(col)
            diag1.add(row - col)
            diag2.add(row + col)
            board[row] = '.' * col + 'Q' + '.' * (n - col - 1)

            backtrack(row + 1)

            cols.remove(col)
            diag1.remove(row - col)
            diag2.remove(row + col)
            board[row] = '.' * n

    backtrack(0)
    return solutions

# Time: O(n!)  Space: O(n)
```

#### Dry Run: N=4

```
backtrack(0):
├─ col=0: Place Q at (0,0)
│  cols={0}, diag1={0}, diag2={0}
│  backtrack(1):
│  ├─ col=0: in cols → skip
│  ├─ col=1: (1-1)=0 in diag1 → skip
│  ├─ col=2: Safe! Place Q at (1,2)
│  │  cols={0,2}, diag1={0,-1}, diag2={0,3}
│  │  backtrack(2):
│  │  ├─ col=0: in cols → skip
│  │  ├─ col=1: Safe! Place Q at (2,1)
│  │  │  cols={0,1,2}, diag1={0,-1,1}, diag2={0,3,3}
│  │  │  backtrack(3):
│  │  │  ├─ col=0: in cols → skip
│  │  │  ├─ col=1: in cols → skip
│  │  │  ├─ col=2: in cols → skip
│  │  │  ├─ col=3: (3-3)=0 in diag1 → skip
│  │  │  └─ return
│  │  └─ Undo Q at (2,1)
│  ├─ col=3: (1-3)=-2 not in diag1, (1+3)=4 not in diag2
│  │  But checking... actually need to verify
│  │  col=3: not in cols, (1-3)=-2 not in diag1, (1+3)=4 not in diag2
│  │  Place Q at (1,3)
│  │  backtrack(2):
│  │  ├─ col=0: in cols → skip
│  │  ├─ col=1: (2-1)=1 not in diag1, (2+1)=3 not in diag2
│  │  │  Place Q at (2,1)
│  │  │  backtrack(3):
│  │  │  ├─ col=0: in cols → skip
│  │  │  ├─ col=1: in cols → skip
│  │  │  ├─ col=2: (3-2)=1 in diag1 → skip
│  │  │  ├─ col=3: in cols → skip
│  │  │  └─ return
│  │  └─ Undo Q at (2,1)
│  └─ Undo Q at (1,3)
├─ Undo Q at (1,2)
├─ Undo Q at (0,0)
... (continues exploring other positions)

Solutions found for N=4:
1. .Q.. ...Q Q... ..Q.
2. ..Q. Q... ...Q .Q..
```

---

### 9. Word Search

**Problem:** Given a 2D board and a word, find if the word exists in the board.

```
Board:
[
  ['A','B','C','E'],
  ['S','F','C','S'],
  ['A','D','E','E']
]

Word: "ABCCED"  → true
Word: "SEE"     → true
Word: "ABCB"    → false (can't reuse cells)
```

#### Backtracking Solution

```python
def exist(board: list[list[str]], word: str) -> bool:
    """Find if word exists in board using backtracking."""
    if not board or not word:
        return False

    rows, cols = len(board), len(board[0])

    def backtrack(row: int, col: int, index: int) -> bool:
        if index == len(word):
            return True

        if (row < 0 or row >= rows or
            col < 0 or col >= cols or
            board[row][col] != word[index]):
            return False

        # Mark cell as visited
        temp = board[row][col]
        board[row][col] = '#'

        # Explore all four directions
        found = (backtrack(row + 1, col, index + 1) or
                 backtrack(row - 1, col, index + 1) or
                 backtrack(row, col + 1, index + 1) or
                 backtrack(row, col - 1, index + 1))

        # Undo (backtrack)
        board[row][col] = temp

        return found

    for r in range(rows):
        for c in range(cols):
            if backtrack(r, c, 0):
                return True

    return False

# Time: O(m · n · 4ˡ) where l = word length  Space: O(l)
```

#### Dry Run: "ABCCED" in board

```
Board:
A B C E
S F C S
A D E E

backtrack(0, 0, 0): word[0]='A' ✓
  Mark 'A' as '#'
  # B C E
  S F C S
  A D E E

  backtrack(1, 0, 1): word[1]='B' → 'S' ✗
  backtrack(-1, 0, 1): out of bounds
  backtrack(0, 1, 1): word[1]='B' ✓
    Mark 'B' as '#'
    # # C E
    S F C S
    A D E E

    backtrack(1, 1, 2): word[2]='C' → 'F' ✗
    backtrack(-1, 1, 2): out of bounds
    backtrack(0, 2, 2): word[2]='C' ✓
      Mark 'C' as '#'
      # # # E
      S F C S
      A D E E

      backtrack(1, 2, 3): word[3]='C' ✓
        Mark 'C' as '#'
        # # # E
        S F # S
        A D E E

        backtrack(2, 2, 4): word[4]='E' ✓
          Mark 'E' as '#'
          # # # E
          S F # S
          A D # E

          backtrack(3, 2, 5): word[5]='D' ✓
            Mark 'D' as '#'
            # # # E
            S F # S
            A # # E

            backtrack(4, 2, 6): index == len(word) → return True!

Word found! ✓
```

---

## Summary Table

| # | Problem | Difficulty | Brute Force | Optimal | Key Technique |
|---|---------|------------|-------------|---------|---------------|
| 1 | Factorial | Easy | O(n) iter | O(n) recur | Base case + recursive case |
| 2 | Power of Two | Easy | O(log n) | O(1) | Bit manipulation |
| 3 | Reverse String | Easy | O(n) new | O(n) recur | Two pointers + recursion |
| 4 | Fibonacci | Medium | O(2ⁿ) | O(n) | Memoization |
| 5 | Subsets | Medium | O(n·2ⁿ) | O(n·2ⁿ) | Backtracking |
| 6 | Generate Parentheses | Medium | O(4ⁿ/√n) | O(4ⁿ/√n) | Backtracking + pruning |
| 7 | Combination Sum | Medium | O(n^target) | O(n^target) | Backtracking + sorting |
| 8 | N-Queens | Hard | O(nⁿ) | O(n!) | Backtracking + constraint |
| 9 | Word Search | Hard | O(m·n·4ˡ) | O(m·n·4ˡ) | DFS + backtracking |

### Key Recursion Patterns

```
Factorial/Fibonacci:     Linear recursion → base case + recursive case
Subsets:                 Include/exclude → explore forward index
Permutations:            Swap or used array → explore all positions
Combinations:            Start index + pruning → avoid duplicates
N-Queens:                Row-by-row + constraint checking
Word Search:             DFS + undo (mark visited, restore)
```

---

*Return to: [README.md](./README.md) | [Back to Index](../README.md)*
