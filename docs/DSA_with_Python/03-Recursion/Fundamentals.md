# Recursion Fundamentals

> Understanding recursion through base cases, recursive cases, recursion trees, and classic examples like factorial, fibonacci, and power.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Call-Stack.md)

---

## Table of Contents

1. [What is Recursion?](#what-is-recursion)
2. [Base Case and Recursive Case](#base-case-and-recursive-case)
3. [How Recursion Works](#how-recursion-works)
4. [Recursion Trees](#recursion-trees)
5. [Factorial](#factorial)
6. [Fibonacci Sequence](#fibonacci-sequence)
7. [Power Function](#power-function)
8. [String Recursion](#string-recursion)
9. [List Recursion](#list-recursion)
10. [Tail Recursion](#tail-recursion)
11. [Recursion Patterns](#recursion-patterns)
12. [Practice Exercises](#practice-exercises)

---

## What is Recursion?

Recursion is a technique where a **function calls itself** to solve a problem by breaking it into smaller, identical subproblems.

```
Regular function:
  input → process → output

Recursive function:
  input → base case? → output
        → recursive case → call self with smaller input
```

### The Two Requirements

Every recursive function **must** have:

1. **Base case**: The simplest version of the problem that can be solved directly
2. **Recursive case**: The part that breaks the problem into smaller subproblems

```
def recursive_function(input):
    if base_case(input):      # 1. Stop condition
        return simple_answer
    # 2. Break into smaller problem
    smaller_input = reduce(input)
    result = recursive_function(smaller_input)
    # 3. Combine results (if needed)
    return combine(result)
```

---

## Base Case and Recursive Case

### Anatomy of a Recursive Function

```python
def factorial(n: int) -> int:
    # Base case: the simplest input
    if n <= 1:
        return 1

    # Recursive case: break into smaller problem
    return n * factorial(n - 1)
```

### Visualization

```
factorial(5)
│
├─ Base case? n=5 > 1 → No
│  return 5 * factorial(4)
│
├─ factorial(4)
│  ├─ Base case? n=4 > 1 → No
│  │  return 4 * factorial(3)
│  │
│  ├─ factorial(3)
│  │  ├─ Base case? n=3 > 1 → No
│  │  │  return 3 * factorial(2)
│  │  │
│  │  ├─ factorial(2)
│  │  │  ├─ Base case? n=2 > 1 → No
│  │  │  │  return 2 * factorial(1)
│  │  │  │
│  │  │  ├─ factorial(1)
│  │  │  │  └─ Base case? n=1 ≤ 1 → Yes!
│  │  │  │     return 1
│  │  │  │
│  │  │  └─ return 2 * 1 = 2
│  │  │
│  │  └─ return 3 * 2 = 6
│  │
│  └─ return 4 * 6 = 24
│
└─ return 5 * 24 = 120
```

### Common Base Case Patterns

```python
# Pattern 1: Empty input
def process_list(lst: list) -> int:
    if not lst:  # Empty list
        return 0

# Pattern 2: Single element
def process_list(lst: list) -> int:
    if len(lst) == 1:
        return lst[0]

# Pattern 3: Small enough input
def process(n: int) -> int:
    if n <= 1:  # n is 0 or 1
        return n

# Pattern 4: String too short
def process_string(s: str) -> str:
    if len(s) <= 1:
        return s
```

---

## How Recursion Works

### Step-by-Step Execution

```python
def sum_list(lst: list[int]) -> int:
    """Sum all elements in a list recursively."""
    if not lst:
        return 0
    return lst[0] + sum_list(lst[1:])

# Call: sum_list([1, 2, 3, 4])
```

### Call Stack Visualization

```
Call Stack (growing downward):

┌─────────────────────┐
│ sum_list([1,2,3,4]) │  ← First call
├─────────────────────┤
│ 1 + sum_list([2,3,4])│  ← Waiting for result
├─────────────────────┤
│ 1 + 2 + sum_list([3,4])│  ← Waiting for result
├─────────────────────┤
│ 1 + 2 + 3 + sum_list([4])│  ← Waiting for result
├─────────────────────┤
│ 1 + 2 + 3 + 4 + sum_list([])│  ← Waiting for result
├─────────────────────┤
│ 1 + 2 + 3 + 4 + 0    │  ← Base case reached!
└─────────────────────┘

Now unwinding:
  sum_list([]) = 0
  sum_list([4]) = 4 + 0 = 4
  sum_list([3,4]) = 3 + 4 = 7
  sum_list([2,3,4]) = 2 + 7 = 9
  sum_list([1,2,3,4]) = 1 + 9 = 10

Result: 10
```

### The Two Phases of Recursion

```
Phase 1: WINDING (building up the call stack)
  → Function calls itself repeatedly
  → Each call adds a frame to the stack
  → Continues until base case is reached

Phase 2: UNWINDING (returning results back up)
  → Base case returns a value
  → Each previous call receives the result
  → Results are combined and returned up the stack
```

---

## Recursion Trees

A recursion tree visualizes all recursive calls and their relationships.

### Factorial Tree

```
factorial(5)
│
├── 5 * factorial(4)
│         │
│         ├── 4 * factorial(3)
│         │         │
│         │         ├── 3 * factorial(2)
│         │         │         │
│         │         │         ├── 2 * factorial(1)
│         │         │         │         │
│         │         │         │         └── 1 (base case)
│         │         │         │
│         │         │         └── returns 2 * 1 = 2
│         │         │
│         │         └── returns 3 * 2 = 6
│         │
│         └── returns 4 * 6 = 24
│
└── returns 5 * 24 = 120
```

### Fibonacci Tree (Naive)

```
fib(5)
├── fib(4)
│   ├── fib(3)
│   │   ├── fib(2)
│   │   │   ├── fib(1) = 1
│   │   │   └── fib(0) = 0
│   │   └── fib(1) = 1
│   └── fib(2)
│       ├── fib(1) = 1
│       └── fib(0) = 0
└── fib(3)
    ├── fib(2)
    │   ├── fib(1) = 1
    │   └── fib(0) = 0
    └── fib(1) = 1

Note: fib(3) is computed 2 times!
      fib(2) is computed 3 times!
      This is O(2ⁿ) — very inefficient!
```

### How to Draw a Recursion Tree

```
Step 1: Write the initial call at the top
Step 2: For each recursive call, draw a child node
Step 3: Label each node with its input
Step 4: Mark base cases (leaves)
Step 5: Count total nodes = total function calls
```

---

## Factorial

### Definition

```
n! = n × (n-1) × (n-2) × ... × 2 × 1
0! = 1 (by definition)
1! = 1
5! = 5 × 4 × 3 × 2 × 1 = 120
```

### Recursive Implementation

```python
def factorial(n: int) -> int:
    """Calculate factorial recursively."""
    if n <= 1:  # Base case
        return 1
    return n * factorial(n - 1)  # Recursive case
```

### Iterative Implementation (for comparison)

```python
def factorial_iterative(n: int) -> int:
    """Calculate factorial iteratively."""
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result
```

### Dry Run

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

### Complexity

```
Time:  O(n) — n recursive calls
Space: O(n) — n stack frames

factorial(1000) uses 1000 stack frames!
For very large n, use iterative version.
```

---

## Fibonacci Sequence

### Definition

```
F(0) = 0
F(1) = 1
F(n) = F(n-1) + F(n-2) for n > 1

Sequence: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, ...
```

### Naive Recursive Implementation

```python
def fibonacci(n: int) -> int:
    """Calculate nth Fibonacci number (naive recursion)."""
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)
```

### The Problem with Naive Recursion

```
fib(5) calls:
  fib(4) → calls fib(3) and fib(2)
  fib(3) → calls fib(2) and fib(1)
  fib(2) → calls fib(1) and fib(0)

But fib(3) is called TWICE:
  fib(5) → fib(4) → fib(3)
  fib(5) → fib(3)

And fib(2) is called THREE times:
  fib(5) → fib(4) → fib(3) → fib(2)
  fib(5) → fib(4) → fib(2)
  fib(5) → fib(3) → fib(2)

Total calls: O(2ⁿ) — exponential!
```

### Recursion Tree for fib(5)

```
                    fib(5)
                   /      \
              fib(4)        fib(3)
             /     \        /    \
         fib(3)   fib(2)  fib(2) fib(1)
         /   \     /  \    /  \
     fib(2) fib(1) fib(1) fib(0) fib(1) fib(0)
     /   \
 fib(1) fib(0)

Total nodes: 15 (for fib(5))
For fib(n): approximately 2ⁿ nodes
```

### Optimized: Memoization (Top-Down DP)

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fibonacci_memo(n: int) -> int:
    """Calculate Fibonacci with memoization."""
    if n <= 1:
        return n
    return fibonacci_memo(n - 1) + fibonacci_memo(n - 2)

# Time: O(n)  Space: O(n)
```

### Optimized: Bottom-Up DP

```python
def fibonacci_dp(n: int) -> int:
    """Calculate Fibonacci using bottom-up DP."""
    if n <= 1:
        return n
    dp = [0] * (n + 1)
    dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]

# Time: O(n)  Space: O(n)
```

### Optimized: Space-Efficient

```python
def fibonacci_efficient(n: int) -> int:
    """Calculate Fibonacci with O(1) space."""
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b

# Time: O(n)  Space: O(1)
```

### Comparison

```
Method          Time     Space   Calls for fib(40)
──────────────────────────────────────────────────
Naive           O(2ⁿ)    O(n)    ~331 million
Memoization     O(n)     O(n)    41
Bottom-up       O(n)     O(n)    41
Space-efficient O(n)     O(1)    41
```

---

## Power Function

### Definition

```
power(base, exp) = base ^ exp
```

### Naive Implementation

```python
def power_naive(base: int, exp: int) -> int:
    """Calculate base^exp by multiplying exp times."""
    if exp == 0:
        return 1
    if exp < 0:
        return 1 / power_naive(base, -exp)
    return base * power_naive(base, exp - 1)

# Time: O(n)  Space: O(n)
```

### Fast Exponentiation (Divide and Conquer)

```python
def power_fast(base: int, exp: int) -> int:
    """Calculate base^exp using divide and conquer."""
    if exp == 0:
        return 1
    if exp < 0:
        return 1 / power_fast(base, -exp)

    half = power_fast(base, exp // 2)
    if exp % 2 == 0:
        return half * half
    else:
        return half * half * base

# Time: O(log n)  Space: O(log n)
```

### Why Fast Exponentiation Works

```
base^exp = (base^(exp/2))²           if exp is even
base^exp = (base^(exp/2))² * base    if exp is odd

Example: 2^10
= (2^5)²
= (2^2 * 2^2 * 2)²
= ((2^1)² * (2^1)² * 2)²
= (((2^0)² * 2) * ((2^0)² * 2) * 2)²
= ((1*2) * (1*2) * 2)²
= (2 * 2 * 2)²
= 8²
= 64

Only 4 multiplications instead of 10!
```

### Recursion Tree for power(2, 10)

```
power(2, 10)
│
├─ power(2, 5)
│  │
│  ├─ power(2, 2)
│  │  │
│  │  ├─ power(2, 1)
│  │  │  │
│  │  │  ├─ power(2, 0) = 1
│  │  │  └─ return 1 * 2 = 2
│  │  │
│  │  └─ return 2 * 2 = 4
│  │
│  └─ power(2, 2) = 4 (reused? No, computed again in naive)
│     return 4 * 4 * 2 = 32
│
└─ return 32 * 32 = 1024

Total multiplications: 4 (vs 10 in naive)
```

---

## String Recursion

### Reverse a String

```python
def reverse_string(s: str) -> str:
    """Reverse a string recursively."""
    if len(s) <= 1:
        return s
    return reverse_string(s[1:]) + s[0]

# "hello" → reverse("ello") + "h"
#         → reverse("llo") + "e" + "h"
#         → reverse("lo") + "l" + "e" + "h"
#         → reverse("o") + "l" + "l" + "e" + "h"
#         → "o" + "l" + "l" + "e" + "h"
#         → "olleh"
```

### Check Palindrome

```python
def is_palindrome(s: str) -> bool:
    """Check if string is palindrome recursively."""
    if len(s) <= 1:
        return True
    if s[0] != s[-1]:
        return False
    return is_palindrome(s[1:-1])
```

### Count Characters

```python
def count_char(s: str, char: str) -> int:
    """Count occurrences of char in s recursively."""
    if not s:
        return 0
    count = 1 if s[0] == char else 0
    return count + count_char(s[1:], char)
```

### Remove Characters

```python
def remove_char(s: str, char: str) -> str:
    """Remove all occurrences of char from s recursively."""
    if not s:
        return ""
    if s[0] == char:
        return remove_char(s[1:], char)
    return s[0] + remove_char(s[1:], char)
```

---

## List Recursion

### Sum of List

```python
def sum_list(lst: list[int]) -> int:
    """Sum all elements recursively."""
    if not lst:
        return 0
    return lst[0] + sum_list(lst[1:])
```

### Find Maximum

```python
def find_max(lst: list[int]) -> int:
    """Find maximum element recursively."""
    if len(lst) == 1:
        return lst[0]
    rest_max = find_max(lst[1:])
    return lst[0] if lst[0] > rest_max else rest_max
```

### Reverse List

```python
def reverse_list(lst: list) -> list:
    """Reverse a list recursively."""
    if len(lst) <= 1:
        return lst
    return reverse_list(lst[1:]) + [lst[0]]
```

### Flatten Nested List

```python
def flatten(lst: list) -> list:
    """Flatten a nested list recursively."""
    result: list = []
    for item in lst:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result

# [[1, 2], [3, [4, 5]], 6] → [1, 2, 3, 4, 5, 6]
```

---

## Tail Recursion

A function is **tail recursive** if the recursive call is the **last operation**.

### Not Tail Recursive

```python
def factorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial(n - 1)  # ← NOT tail recursive!
    # The multiplication happens AFTER the recursive call returns
```

### Tail Recursive Version

```python
def factorial_tail(n: int, accumulator: int = 1) -> int:
    """Tail-recursive factorial."""
    if n <= 1:
        return accumulator
    return factorial_tail(n - 1, n * accumulator)  # ← Tail recursive!
    # The recursive call is the LAST operation

# factorial_tail(5)
# = factorial_tail(4, 5)
# = factorial_tail(3, 20)
# = factorial_tail(2, 60)
# = factorial_tail(1, 120)
# = 120
```

### Why Tail Recursion Matters

```
Regular recursion:
  return n * factorial(n - 1)
  ↑ Must keep stack frame to multiply AFTER return

Tail recursion:
  return factorial_tail(n - 1, n * acc)
  ↑ Stack frame can be REUSED (tail call optimization)

Some languages (Scheme, Haskell) automatically optimize tail recursion.
Python does NOT optimize tail recursion, but it's still good practice.
```

### Tail Recursive Fibonacci

```python
def fibonacci_tail(n: int, a: int = 0, b: int = 1) -> int:
    """Tail-recursive Fibonacci."""
    if n == 0:
        return a
    if n == 1:
        return b
    return fibonacci_tail(n - 1, b, a + b)

# fibonacci_tail(5)
# = fibonacci_tail(4, 1, 1)
# = fibonacci_tail(3, 1, 2)
# = fibonacci_tail(2, 2, 3)
# = fibonacci_tail(1, 3, 5)
# = 5
```

---

## Recursion Patterns

### Pattern 1: Linear Recursion

One recursive call per function call.

```python
def linear(n: int) -> int:
    if n == 0:
        return 0
    return n + linear(n - 1)  # One recursive call
```

### Pattern 2: Binary Recursion

Two recursive calls per function call.

```python
def fibonacci(n: int) -> int:
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)  # Two recursive calls
```

### Pattern 3: Head Recursion

Recursive call is the first operation.

```python
def head_recursion(n: int) -> int:
    if n == 0:
        return 0
    head_recursion(n - 1)  # Recursive call FIRST
    print(n)               # Then do work
```

### Pattern 4: Tree Recursion

Multiple recursive calls forming a tree structure.

```python
def tree_recursion(n: int) -> int:
    if n <= 0:
        return 0
    for i in range(n):
        tree_recursion(n - 1)  # Multiple calls
    return n
```

---

## Practice Exercises

### Exercise 1: Sum of Digits

```python
def digit_sum(n: int) -> int:
    """Sum all digits of n recursively."""
    n = abs(n)
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)

# digit_sum(1234) = 4 + digit_sum(123) = 4 + 3 + digit_sum(12) = 4 + 3 + 2 + digit_sum(1) = 4 + 3 + 2 + 1 = 10
```

### Exercise 2: Binary Representation

```python
def to_binary(n: int) -> str:
    """Convert integer to binary string recursively."""
    if n == 0:
        return "0"
    if n == 1:
        return "1"
    return to_binary(n // 2) + str(n % 2)

# to_binary(10) = to_binary(5) + "0" = to_binary(2) + "1" + "0" = to_binary(1) + "0" + "1" + "0" = "1" + "0" + "1" + "0" = "1010"
```

### Exercise 3: GCD (Euclidean Algorithm)

```python
def gcd(a: int, b: int) -> int:
    """Find GCD using Euclidean algorithm."""
    if b == 0:
        return a
    return gcd(b, a % b)

# gcd(48, 18) = gcd(18, 12) = gcd(12, 6) = gcd(6, 0) = 6
```

### Exercise 4: Tower of Hanoi

```python
def hanoi(n: int, source: str, target: str, auxiliary: str) -> list[tuple[str, str]]:
    """Solve Tower of Hanoi for n disks."""
    if n == 0:
        return []
    moves = []
    moves.extend(hanoi(n - 1, source, auxiliary, target))
    moves.append((source, target))
    moves.extend(hanoi(n - 1, auxiliary, target, source))
    return moves
```

### Exercise 5: Permutations

```python
def permutations(s: str) -> list[str]:
    """Generate all permutations of a string."""
    if len(s) <= 1:
        return [s]
    result: list[str] = []
    for i, char in enumerate(s):
        for perm in permutations(s[:i] + s[i + 1:]):
            result.append(char + perm)
    return result

# permutations("abc") = ["abc", "acb", "bac", "bca", "cab", "cba"]
```

---

## Summary

- **Base case**: The simplest input that can be solved directly
- **Recursive case**: Breaks the problem into smaller subproblems
- **Recursion tree**: Visualizes all recursive calls
- **Memoization**: Caches results to avoid redundant computation
- **Tail recursion**: Recursive call is the last operation (not optimized in Python)
- **Always check**: Do you have a base case? Are you making progress?

---

*Next: [Call-Stack.md](./Call-Stack.md) — How Python's call stack manages recursion, stack frames, and recursion vs iteration.*
