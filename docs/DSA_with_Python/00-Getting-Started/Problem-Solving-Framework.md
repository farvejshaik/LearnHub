# Problem-Solving Framework

> A systematic 5-step approach to solve any DSA problem. Use this framework in interviews, competitions, and daily coding.

**Phase:** 1 - Foundations | **Time:** 2h

[Back to Index](../README.md) | [Previous: Big-O Notation](./Big-O-Notation.md) | [Next: Phase 2](../01-Linear-Data-Structures/README.md)

---

## Table of Contents

1. [The 5-Step Framework](#1-the-5-step-framework)
2. [Step 1: Understand the Problem](#2-step-1-understand-the-problem)
3. [Step 2: Explore Examples](#3-step-2-explore-examples)
4. [Step 3: Break Down](#4-step-3-break-down)
5. [Step 4: Solve](#5-step-4-solve)
6. [Step 5: Reflect](#6-step-5-reflect)
7. [Template for Solving DSA Problems](#7-template-for-solving-dsa-problems)
8. [How to Approach Interview Problems](#8-how-to-approach-interview-problems)
9. [Common Patterns Overview](#9-common-patterns-overview)
10. [Practice Template](#10-practice-template)

---

## 1. The 5-Step Framework

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  ┌──────────────┐                                               │
│  │ Step 1:      │  Read the problem carefully.                  │
│  │ UNDERSTAND   │  Identify input, output, constraints.         │
│  └──────┬───────┘  Clarify ambiguities.                         │
│         │                                                       │
│         ▼                                                       │
│  ┌──────────────┐                                               │
│  │ Step 2:      │  Trace through small examples by hand.        │
│  │ EXPLORE      │  Identify edge cases.                         │
│  └──────┬───────┘  Look for patterns.                           │
│         │                                                       │
│         ▼                                                       │
│  ┌──────────────┐                                               │
│  │ Step 3:      │  Divide into subproblems.                     │
│  │ BREAK DOWN   │  Choose a strategy.                           │
│  └──────┬───────┘  Outline your approach.                       │
│         │                                                       │
│         ▼                                                       │
│  ┌──────────────┐                                               │
│  │ Step 4:      │  Write clean, working code.                   │
│  │ SOLVE        │  Test against your examples.                  │
│  └──────┬───────┘  Debug if needed.                             │
│         │                                                       │
│         ▼                                                       │
│  ┌──────────────┐                                               │
│  │ Step 5:      │  Analyze complexity.                          │
│  │ REFLECT      │  Optimize if possible.                        │
│  └──────────────┘  Learn from the problem.                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Time allocation for a 45-minute interview:**

| Step | Time | Activity |
|------|------|----------|
| 1 | 5 min | Read, clarify, restate |
| 2 | 5 min | Trace examples, find edge cases |
| 3 | 5 min | Plan approach, discuss trade-offs |
| 4 | 20 min | Code, test, debug |
| 5 | 5 min | Analyze, optimize, discuss |

---

## 2. Step 1: Understand the Problem

### Questions to Ask

```
INPUT:
- What data type is the input?
- What are the dimensions (1D, 2D, tree)?
- What are the constraints on values?
- How large can n be?

OUTPUT:
- What should the function return?
- What format should the output be?
- Can there be multiple valid answers?

EDGE CASES:
- What happens with empty input?
- What about single element?
- What about maximum constraints?

EXAMPLES:
- Can you walk me through a simple example?
- Are there test cases I can look at?
```

### Problem Understanding Template

```python
"""
PROBLEM: Two Sum

RESTATE IN MY OWN WORDS:
  Given an array and a target, find two indices whose values sum to target.

INPUT:
  nums: list[int] - array of integers
  target: int - target sum
  Constraints: 2 <= len(nums) <= 10^4

OUTPUT:
  list[int] - two indices [i, j] where nums[i] + nums[j] == target

EDGE CASES:
  - len(nums) == 2 (only one pair)
  - Negative numbers
  - Zero in array
  - Duplicate values

EXAMPLES:
  nums = [2, 7, 11, 15], target = 9  => [0, 1]
  nums = [3, 2, 4], target = 6       => [1, 2]
  nums = [3, 3], target = 6          => [0, 1]
"""
```

### Common Clarifying Questions

```
1. "Can the input be empty?"
2. "Are all elements unique?"
3. "Can there be duplicate values?"
4. "What should I return if no solution exists?"
5. "Are negative numbers possible?"
6. "Is the array sorted?"
7. "What's the expected time/space complexity?"
```

---

## 3. Step 2: Explore Examples

### Start Simple

```
Example: Two Sum with nums = [2, 7, 11, 15], target = 9

Step-by-step trace:
  i=0: 2 + 7 = 9  => found! Return [0, 1]

Key observations:
  - We need pairs that sum to target
  - For each number, we need its complement (target - num)
  - If complement exists in our seen values, we have the answer
```

### Try Edge Cases

```
Case 1: Minimum input
  nums = [1, 2], target = 3
  -> Only one pair: [0, 1]

Case 2: All negatives
  nums = [-3, -1, -4, -2], target = -5
  -> -3 + -2 = -5 => [0, 3]

Case 3: Zero in array
  nums = [0, 4, 3, 0], target = 0
  -> 0 + 0 = 0 => [0, 3]

Case 4: Large values
  nums = [1000000, 2000000, 3000000], target = 5000000
  -> Works with int overflow? Python handles big integers.
```

### Look for Patterns

```
Pattern recognition questions:
1. Is the data sorted?
2. Are there duplicates?
3. Can I use extra space?
4. Is there a two-pointer opportunity?
5. Would a hash map help?
6. Is this a graph/tree problem?
```

---

## 4. Step 3: Break Down

### Brute Force First

```python
# Two Sum - Brute Force
def two_sum_brute(nums: list[int], target: int) -> tuple[int, int]:
    """O(n^2) time, O(1) space."""
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return (i, j)
    return (-1, -1)

# This works but is slow. Let's optimize.
```

### Optimize

```python
# Two Sum - Optimized with Hash Map
def two_sum_optimized(nums: list[int], target: int) -> tuple[int, int]:
    """O(n) time, O(n) space."""
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return (seen[complement], i)
        seen[num] = i
    return (-1, -1)

# Trade-off: O(n^2) time + O(1) space  vs  O(n) time + O(n) space
# Always discuss trade-offs in interviews!
```

### Plan the Structure

```
Algorithm outline:
1. Create empty hash map
2. For each element:
   a. Calculate complement
   b. Check if complement exists in hash map
   c. If yes, return both indices
   d. If no, add current element to hash map
3. If no pair found, return error

Time: O(n) - single pass
Space: O(n) - hash map stores up to n elements
```

---

## 5. Step 4: Solve

### Write Clean Code

```python
def two_sum(nums: list[int], target: int) -> tuple[int, int]:
    """
    Find two indices whose values sum to target.
    
    Args:
        nums: List of integers
        target: Target sum
        
    Returns:
        Tuple of two indices, or (-1, -1) if not found
        
    Time: O(n) | Space: O(n)
    """
    seen: dict[int, int] = {}
    
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return (seen[complement], i)
        seen[num] = i
    
    return (-1, -1)
```

### Test Against Examples

```python
# Test cases
assert two_sum([2, 7, 11, 15], 9) == (0, 1)
assert two_sum([3, 2, 4], 6) == (1, 2)
assert two_sum([3, 3], 6) == (0, 1)
assert two_sum([1, 2, 3], 7) == (-1, -1)  # no solution
assert two_sum([0, 4, 3, 0], 0) == (0, 3)

print("All tests passed!")
```

### Debugging Checklist

```
1. Does it handle empty input?
2. Does it handle single element?
3. Does it handle the maximum constraint?
4. Are there off-by-one errors?
5. Are variable names clear?
6. Is the return type correct?
7. Does it match the examples?
```

---

## 6. Step 5: Reflect

### Analyze Complexity

```python
"""
Time Complexity:
- Single pass through array: O(n)
- Hash map operations (get/set): O(1) average
- Total: O(n)

Space Complexity:
- Hash map stores up to n elements: O(n)
- No other data structures: O(1) auxiliary
- Total: O(n)

Trade-offs discussed:
- Brute force: O(n^2) time, O(1) space
- Hash map: O(n) time, O(n) space
- Chose hash map for better time complexity
"""
```

### Optimize Further?

```
Optimization questions:
1. Can I reduce time complexity?
2. Can I reduce space complexity?
3. Can I make the code cleaner?
4. Can I reuse this pattern elsewhere?

For Two Sum:
- Two pointer approach (if sorted): O(n) time, O(1) space
- But sorting takes O(n log n) + O(n) to track indices
- Hash map is optimal for unsorted input
```

### Learn from the Problem

```
Reflection questions:
1. What pattern did this problem use?
2. What data structure was key?
3. What mistakes did I make?
4. What would I do differently?
5. What similar problems exist?

Key takeaways:
- Hash maps excel at "find complement" problems
- Always consider the trade-off between time and space
- The "seen values" pattern appears in many problems
```

---

## 7. Template for Solving DSA Problems

### Problem Analysis Template

```python
"""
PROBLEM NAME:
  [Restate in your own words]

EXAMPLES:
  Example 1: Input: ... => Output: ...
  Example 2: Input: ... => Output: ...

EDGE CASES:
  - Empty input: ...
  - Single element: ...
  - Maximum constraint: ...

APPROACH:
  Strategy: [Two pointer / Hash map / Sliding window / etc.]
  
  Algorithm:
  1. Step one
  2. Step two
  3. Step three
  
  Time: O(...) - [justification]
  Space: O(...) - [justification]

CODE:
"""
def solution(...) -> ...:
    # Implementation
    pass

# TESTS:
# assert solution(...) == ...
```

### Interview Script Template

```
"Let me make sure I understand the problem...
 [Restate problem]

 Here are some examples I want to trace through...
 [Walk through examples]

 I notice [pattern/observation]. I think we can use [approach].
 
 The algorithm would be:
 1. [Step 1]
 2. [Step 2]
 3. [Step 3]
 
 This would be O([time]) time and O([space]) space.
 
 Let me code this up...
 [Write code]
 
 Let me trace through an example to verify...
 [Test]
 
 Would you like me to optimize further?"
```

---

## 8. How to Approach Interview Problems

### Before Coding

```
DO:
  - Read the problem twice
  - Ask clarifying questions
  - Trace examples by hand
  - Discuss approach before coding
  - Start with brute force
  
DON'T:
  - Start coding immediately
  - Assume constraints
  - Skip examples
  - Jump to optimized solution without explaining
  - Ignore edge cases
```

### While Coding

```
DO:
  - Think out loud
  - Write clean, readable code
  - Use meaningful variable names
  - Handle edge cases
  - Test as you go
  
DON'T:
  - Code silently
  - Use single-letter variables
  - Ignore error handling
  - Write everything then test
```

### After Coding

```
DO:
  - Trace through an example
  - Analyze time/space complexity
  - Discuss optimizations
  - Mention alternative approaches
  - Thank the interviewer
  
DON'T:
  - Say "I'm done" and stop
  - Forget complexity analysis
  - Ignore optimization opportunities
```

---

## 9. Common Patterns Overview

### Pattern 1: Two Pointer

```
When to use:
  - Array is sorted (or can be sorted)
  - Finding pairs/triplets
  - Palindrome problems

Key insight:
  Use two pointers moving toward each other

Example: Two Sum (Sorted Array)
  nums = [1, 2, 3, 4, 6], target = 6
  left=0, right=4: 1+6=7 > 6, move right--
  left=0, right=3: 1+4=5 < 6, move left++
  left=1, right=3: 2+4=6 = 6, found! [1, 3]
```

### Pattern 2: Sliding Window

```
When to use:
  - Contiguous subarray/substring problems
  - Finding min/max/sum of window
  - Fixed or variable window size

Key insight:
  Expand window until condition met, then shrink

Example: Max Sum Subarray of Size K
  nums = [1, 4, 2, 10, 2, 3, 1, 0, 20], k = 4
  Window [1,4,2,10] = 17
  Window [4,2,10,2] = 18
  Window [2,10,2,3] = 17
  Window [10,2,3,1] = 16
  Window [2,3,1,0] = 6
  Window [3,1,0,20] = 24  <- max
```

### Pattern 3: Hash Map

```
When to use:
  - Frequency counting
  - Finding duplicates
  - Anagram problems
  - Two Sum variations

Key insight:
  Trade space for O(1) lookups

Example: Character Frequency
  "hello" -> {'h': 1, 'e': 1, 'l': 2, 'o': 1}
```

### Pattern 4: Divide and Conquer

```
When to use:
  - Binary search
  - Merge sort
  - Tree traversals
  - Problems that can be split

Key insight:
  Split problem, solve parts, combine

Example: Binary Search
  [1, 2, 3, 4, 5, 6, 7], target = 5
  Mid = 4, 4 < 5, search right
  Mid = 6, 6 > 5, search left
  Mid = 5, found!
```

### Pattern 5: Dynamic Programming

```
When to use:
  - Optimization problems
  - Counting problems
  - Overlapping subproblems
  - Optimal substructure

Key insight:
  Store solutions to subproblems

Example: Fibonacci
  fib(5) = fib(4) + fib(3)
  fib(4) = fib(3) + fib(2)
  Store fib(3) to avoid recomputation
```

### Pattern 6: Backtracking

```
When to use:
  - Permutations/Combinations
  - Constraint satisfaction
  - Path finding
  - Subset problems

Key insight:
  Try all options, undo if wrong

Example: Permutations
  [1, 2, 3] ->
  [1] + perms([2,3]) -> [1,2,3], [1,3,2]
  [2] + perms([1,3]) -> [2,1,3], [2,3,1]
  [3] + perms([1,2]) -> [3,1,2], [3,2,1]
```

### Pattern Selection Guide

```
┌──────────────────────────┬───────────────────────┐
│ Problem Type             │ Pattern               │
├──────────────────────────┼───────────────────────┤
│ Find pair with sum       │ Two Pointer / Hash    │
│ Subarray sum/average     │ Sliding Window        │
│ Frequency counting       │ Hash Map              │
│ Sorted array search      │ Binary Search         │
│ Tree traversal           │ DFS / BFS             │
│ Shortest path            │ BFS / Dijkstra        │
│ Optimization + overlap   │ Dynamic Programming   │
│ Generate all solutions   │ Backtracking          │
│ Top/Bottom K elements    │ Heap                  │
│ Connect components       │ Union-Find            │
└──────────────────────────┴───────────────────────┘
```

---

## 10. Practice Template

### Daily Practice Log

```python
"""
Date: _______________
Problem: _______________
Source: _______________

Time spent: _____ minutes

Step 1 - Understand:
  [ ] Problem restated
  [ ] Input/Output identified
  [ ] Edge cases listed

Step 2 - Examples:
  [ ] Simple example traced
  [ ] Edge cases traced
  [ ] Patterns identified

Step 3 - Break Down:
  [ ] Brute force discussed
  [ ] Optimization identified
  [ ] Algorithm outlined

Step 4 - Solve:
  [ ] Code written
  [ ] Tests passing
  [ ] Debugged

Step 5 - Reflect:
  [ ] Time complexity: O(____)
  [ ] Space complexity: O(____)
  [ ] Optimizations discussed
  [ ] Similar problems identified

Rating: __ / 5
Key learning: _______________
"""
```

### Weekly Review Template

```python
"""
Week of: _______________

Problems solved: ___

Patterns practiced:
  - [ ] Two Pointer
  - [ ] Sliding Window
  - [ ] Hash Map
  - [ ] Binary Search
  - [ ] DFS/BFS
  - [ ] Dynamic Programming
  - [ ] Backtracking

Weak areas to improve:
  1. _______________
  2. _______________
  3. _______________

Next week focus:
  1. _______________
  2. _______________
"""
```

### Problem Difficulty Progression

```
Beginner (Phase 1-2):
  - Two Sum
  - Valid Parentheses
  - Reverse Linked List
  - Maximum Subarray

Intermediate (Phase 3-5):
  - LRU Cache
  - Word Ladder
  - Merge K Sorted Lists
  - Course Schedule

Advanced (Phase 6+):
  - Median of Two Sorted Arrays
  - Regular Expression Matching
  - Alien Dictionary
  - Serialize/Deserialize Binary Tree
```

---

## Key Takeaways

1. **Always start by understanding** - Don't rush to code
2. **Examples reveal patterns** - Trace manually first
3. **Brute force is a starting point** - Not the final answer
4. **Discuss trade-offs** - Show you understand complexity
5. **Reflect after solving** - Learning happens in reflection

---

*The framework becomes automatic with practice. Use it for every problem you solve.*

**Congratulations! You've completed Phase 1: Foundations. You're ready for Phase 2: Linear Data Structures.**
