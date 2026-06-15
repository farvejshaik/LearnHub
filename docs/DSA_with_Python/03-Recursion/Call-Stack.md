# The Call Stack and Recursion

> How Python manages recursive function calls using the call stack, stack frames, and the tradeoffs between recursion and iteration.

**Phase:** 2 - Linear Structures | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Fundamentals.md) | [Next](./Backtracking-Intro.md)

---

## Table of Contents

1. [What is the Call Stack?](#what-is-the-call-stack)
2. [Stack Frames](#stack-frames)
3. [How Recursion Uses the Stack](#how-recursion-uses-the-stack)
4. [Stack Overflow](#stack-overflow)
5. [Tail Recursion and Optimization](#tail-recursion-and-optimization)
6. [Recursion vs Iteration](#recursion-vs-iteration)
7. [Converting Recursion to Iteration](#converting-recursion-to-iteration)
8. [Python's Recursion Limit](#pythons-recursion-limit)
9. [Practice Exercises](#practice-exercises)

---

## What is the Call Stack?

The call stack is a **LIFO (Last In, First Out)** data structure that Python uses to keep track of active function calls.

```
When you call a function:
  → A new "frame" is PUSHED onto the stack
  → The function runs
  → When it returns, the frame is POPPED off the stack

When a function calls another:
  → Current function is PAUSED
  → New function's frame is PUSHED
  → New function runs
  → When new function returns, previous function RESUMES
```

### Simple Example

```python
def greet(name: str) -> str:
    message = make_message(name)
    return message

def make_message(name: str) -> str:
    return f"Hello, {name}!"

greet("Alice")
```

### Call Stack Visualization

```
Step 1: greet("Alice") called
┌─────────────────────┐
│ greet("Alice")      │  ← Top of stack
└─────────────────────┘

Step 2: greet calls make_message
┌─────────────────────┐
│ make_message("Alice")│  ← Top of stack (running)
├─────────────────────┤
│ greet("Alice")      │  ← Paused (waiting)
└─────────────────────┘

Step 3: make_message returns
┌─────────────────────┐
│ greet("Alice")      │  ← Resumed (running)
└─────────────────────┘

Step 4: greet returns
┌─────────────────────┐
│ (empty)             │  ← Stack is empty
└─────────────────────┘
```

---

## Stack Frames

Each function call creates a **stack frame** containing:

```
Stack Frame Contents:
┌─────────────────────────┐
│ Return Address          │  Where to go back to
├─────────────────────────┤
│ Local Variables         │  Variables defined in function
├─────────────────────────┤
│ Parameters              │  Function arguments
├─────────────────────────┤
│ Expression Stack        │  Intermediate calculations
└─────────────────────────┘
```

### Example: factorial(4)

```python
def factorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial(n - 1)
```

### Stack Frames During Execution

```
Call: factorial(4)

Frame 3 (top):
┌─────────────────────────────┐
│ n = 2                       │
│ return: 2 * factorial(1)    │
│ waiting for factorial(1)    │
└─────────────────────────────┘

Frame 2:
┌─────────────────────────────┐
│ n = 3                       │
│ return: 3 * factorial(2)    │
│ waiting for factorial(2)    │
└─────────────────────────────┘

Frame 1:
┌─────────────────────────────┐
│ n = 4                       │
│ return: 4 * factorial(3)    │
│ waiting for factorial(3)    │
└─────────────────────────────┘

Total memory used: 3 frames × (variables + return address)
```

---

## How Recursion Uses the Stack

### Recursive factorial(5) — Full Stack Trace

```python
def factorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial(n - 1)
```

```
WINDING PHASE (building stack):

Call 1: factorial(5)
  Push frame: n=5, waiting for factorial(4)

Call 2: factorial(4)
  Push frame: n=4, waiting for factorial(3)

Call 3: factorial(3)
  Push frame: n=3, waiting for factorial(2)

Call 4: factorial(2)
  Push frame: n=2, waiting for factorial(1)

Call 5: factorial(1)
  Push frame: n=1
  BASE CASE! Return 1

Stack at maximum:
┌────────────────────┐
│ factorial(1) → 1   │  ← Top (base case)
├────────────────────┤
│ factorial(2)       │
├────────────────────┤
│ factorial(3)       │
├────────────────────┤
│ factorial(4)       │
├────────────────────┤
│ factorial(5)       │  ← Bottom
└────────────────────┘

UNWINDING PHASE (returning results):

Pop factorial(1): return 1
Pop factorial(2): return 2 * 1 = 2
Pop factorial(3): return 3 * 2 = 6
Pop factorial(4): return 4 * 6 = 24
Pop factorial(5): return 5 * 24 = 120

Final result: 120
```

### Memory Usage Diagram

```
Stack depth vs. recursion depth:

n=1:  1 frame   ██
n=2:  2 frames  ████
n=3:  3 frames  ██████
n=4:  4 frames  ████████
n=5:  5 frames  ██████████
...
n=k:  k frames  ████████████████████

Space complexity: O(n) — linear with recursion depth
```

---

## Stack Overflow

When recursion goes too deep, the stack runs out of memory.

```python
def infinite_recursion():
    return infinite_recursion()  # No base case!

# Python's error:
# RecursionError: maximum recursion depth exceeded
```

### Stack Overflow Visualization

```
Python default recursion limit: 1000 frames

Call 1:     stack_size = 1 frame
Call 2:     stack_size = 2 frames
...
Call 1000:  stack_size = 1000 frames
Call 1001:  RecursionError! Stack overflow!

┌────────────────────────┐
│ (frame 1001)           │  ← OVERFLOW!
├────────────────────────┤
│ (frame 1000)           │
├────────────────────────┤
│ ...                    │
├────────────────────────┤
│ (frame 1)              │
└────────────────────────┘
```

### How to Avoid Stack Overflow

```python
# Option 1: Increase recursion limit (use carefully!)
import sys
sys.setrecursionlimit(10_000)

# Option 2: Convert to iteration
def factorial_iterative(n: int) -> int:
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

# Option 3: Use tail recursion (not optimized in Python, but good practice)
def factorial_tail(n: int, acc: int = 1) -> int:
    if n <= 1:
        return acc
    return factorial_tail(n - 1, n * acc)
```

---

## Tail Recursion and Optimization

### What is Tail Recursion?

A function is **tail recursive** if the recursive call is the **very last operation**.

```python
# NOT tail recursive — multiplication happens AFTER return
def factorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial(n - 1)
    # ↑ This is NOT the last operation
    #   The multiplication n * result happens after factorial returns

# Tail recursive — recursive call IS the last operation
def factorial_tail(n: int, acc: int = 1) -> int:
    if n <= 1:
        return acc
    return factorial_tail(n - 1, n * acc)
    # ↑ This IS the last operation
```

### Tail Call Optimization (TCO)

Some languages automatically optimize tail recursion by **reusing the stack frame**:

```
Without TCO:              With TCO:
factorial(5)              factorial(5, 1)
factorial(4)              factorial(4, 5)
factorial(3)              factorial(3, 20)
factorial(2)              factorial(2, 60)
factorial(1)              factorial(1, 120)
= 120                     = 120

5 stack frames            1 stack frame (reused!)
O(n) space                O(1) space
```

### Languages with TCO

```
✅ Scheme, Haskell, Erlang, Clojure
❌ Python, Java, C++, JavaScript (mostly)

Python explicitly does NOT do tail call optimization.
Guido van Rossum (Python creator) argues it makes debugging harder.
```

---

## Recursion vs Iteration

### Comparison Table

```
Aspect              Recursion               Iteration
─────────────────────────────────────────────────────────────
Code clarity        Often cleaner           Sometimes complex
Memory              O(depth) stack frames   O(1) typically
Performance         Function call overhead  Usually faster
Stack overflow      Risk for deep recursion No risk
Debugging           Harder (many frames)    Easier
Best for            Trees, graphs, backtracking  Simple loops
```

### Example: Sum of List

```python
# Recursive — clean but uses stack
def sum_recursive(lst: list[int]) -> int:
    if not lst:
        return 0
    return lst[0] + sum_recursive(lst[1:])

# Iterative — more verbose but no stack risk
def sum_iterative(lst: list[int]) -> int:
    total = 0
    for num in lst:
        total += num
    return total
```

### Example: Fibonacci

```python
# Recursive — elegant but O(2ⁿ)
def fib_recursive(n: int) -> int:
    if n <= 1:
        return n
    return fib_recursive(n - 1) + fib_recursive(n - 2)

# Iterative — O(n) time, O(1) space
def fib_iterative(n: int) -> int:
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b
```

### When to Use Each

```
Use RECURSION when:
  ✓ Problem has recursive structure (trees, graphs)
  ✓ You need backtracking
  ✓ Divide and conquer algorithms
  ✓ Code clarity is important
  ✓ Depth is limited

Use ITERATION when:
  ✓ Simple loop suffices
  ✓ Deep recursion possible
  ✓ Performance is critical
  ✓ You need O(1) space
```

---

## Converting Recursion to Iteration

### Using an Explicit Stack

```python
def factorial_iterative(n: int) -> int:
    """Convert recursive factorial to iterative."""
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

# For more complex recursion, use an explicit stack:
def flatten_recursive(nested: list) -> list:
    """Flatten nested list using explicit stack."""
    stack = list(reversed(nested))
    result: list = []
    while stack:
        item = stack.pop()
        if isinstance(item, list):
            stack.extend(reversed(item))
        else:
            result.append(item)
    return result
```

### Tail Recursive to Iterative

```python
# Tail recursive
def factorial_tail(n: int, acc: int = 1) -> int:
    if n <= 1:
        return acc
    return factorial_tail(n - 1, n * acc)

# Equivalent iterative
def factorial_iterative(n: int) -> int:
    acc = 1
    while n > 1:
        acc *= n
        n -= 1
    return acc

# Pattern: The accumulator becomes a loop variable
# The recursive call becomes the loop body
# The base case becomes the loop condition
```

---

## Python's Recursion Limit

```python
import sys

# Check current limit
print(sys.getrecursionlimit())  # Default: 1000

# Increase limit (use with caution!)
sys.setrecursionlimit(10_000)

# This allows ~10,000 deep recursion
# But each frame still uses memory!
```

### Monitoring Stack Usage

```python
import sys

def depth_check(n: int, max_depth: int = 0) -> int:
    """Track maximum recursion depth."""
    current_depth = len(sys._current_frames())
    max_depth = max(max_depth, current_depth)

    if n <= 0:
        return max_depth
    return depth_check(n - 1, max_depth)

# Python doesn't expose stack size directly,
# but sys._current_frames() shows active frames
```

### Best Practices

```python
# 1. Always have a base case
def safe_recursion(n: int) -> int:
    if n <= 0:  # Base case
        return 0
    return safe_recursion(n - 1)

# 2. Ensure progress toward base case
def progressing(n: int) -> int:
    if n <= 0:
        return 0
    return progressing(n - 1)  # n decreases each time

# 3. Consider iterative alternative for large inputs
def safe_factorial(n: int) -> int:
    if n > 900:  # Too deep for recursion
        return factorial_iterative(n)
    return factorial_recursive(n)

# 4. Use memoization to reduce depth
from functools import lru_cache

@lru_cache(maxsize=None)
def fib_memo(n: int) -> int:
    if n <= 1:
        return n
    return fib_memo(n - 1) + fib_memo(n - 2)
```

---

## Practice Exercises

### Exercise 1: Measure Recursion Depth

```python
import sys

def measure_depth(func, *args):
    """Measure the maximum recursion depth of a function."""
    old_limit = sys.getrecursionlimit()
    depth = 0

    def wrapper(*a, nonlocal depth):
        depth += 1
        return func(*a)

    try:
        sys.setrecursionlimit(10000)
        wrapper(*args)
    except RecursionError:
        return depth
    finally:
        sys.setrecursionlimit(old_limit)
```

### Exercise 2: Convert Recursive to Iterative

```python
def power_recursive(base: int, exp: int) -> int:
    """Recursive power function."""
    if exp == 0:
        return 1
    return base * power_recursive(base, exp - 1)

def power_iterative(base: int, exp: int) -> int:
    """Iterative power function."""
    result = 1
    for _ in range(exp):
        result *= base
    return result
```

### Exercise 3: Tail Recursive Factorial

```python
def factorial_tail(n: int, acc: int = 1) -> int:
    """Tail-recursive factorial."""
    if n <= 1:
        return acc
    return factorial_tail(n - 1, n * acc)

def factorial_iterative(n: int) -> int:
    """Iterative version of tail-recursive factorial."""
    acc = 1
    while n > 1:
        acc *= n
        n -= 1
    return acc
```

### Exercise 4: Stack Safe Recursion

```python
def safe_fibonacci(n: int) -> int:
    """Fibonacci that converts to iteration for large n."""
    if n <= 1:
        return n
    if n > 900:
        # Too deep for recursion, use iteration
        a, b = 0, 1
        for _ in range(2, n + 1):
            a, b = b, a + b
        return b
    # Small n, recursion is fine
    return safe_fibonacci(n - 1) + safe_fibonacci(n - 2)
```

### Exercise 5: Debug Recursive Function

```python
def buggy_factorial(n: int) -> int:
    """Find and fix the bug in this recursive function."""
    # Bug: no progress toward base case
    if n == 0:
        return 1
    return n * buggy_factorial(n)  # Should be n-1!

def fixed_factorial(n: int) -> int:
    """Fixed version."""
    if n == 0:
        return 1
    return n * fixed_factorial(n - 1)  # Fixed!
```

---

## Summary

- **Call stack**: LIFO structure tracking active function calls
- **Stack frame**: Contains local variables, parameters, return address
- **Recursion depth**: Number of nested recursive calls
- **Stack overflow**: Happens when recursion exceeds Python's limit (default 1000)
- **Tail recursion**: Recursive call is last operation (not optimized in Python)
- **Recursion vs iteration**: Recursion for recursive structures, iteration for simple loops
- **Convert to iteration**: Use explicit stack or tail recursive pattern

---

*Next: [Backtracking-Intro.md](./Backtracking-Intro.md) — The explore-then-undo pattern, subsets, permutations, combinations, and N-Queens.*
