# Stack Problems

> Practice stack problems from Easy to Hard with detailed solutions.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./Monotonic-Stack.md) | [Next](../06-Queue/README.md)

---

## Problem Index

| Difficulty | Problem | Key Technique |
|------------|---------|---------------|
| Easy | [Valid Parentheses](#1-valid-parentheses) | Matching pairs |
| Easy | [Min Stack](#2-min-stack) | Auxiliary stack |
| Easy | [Push Pop peekMin](#3-push-pop-peekmin) | Stack operations |
| Medium | [Evaluate Reverse Polish Notation](#4-evaluate-reverse-polish-notation) | Stack evaluation |
| Medium | [Generate Parentheses](#5-generate-parentheses) | Backtracking with stack |
| Medium | [Daily Temperatures](#6-daily-temperatures) | Monotonic stack |
| Medium | [Decode String](#7-decode-string) | Nested stack |
| Hard | [Largest Rectangle in Histogram](#8-largest-rectangle-in-histogram) | Monotonic stack |
| Hard | [Maximal Rectangle](#9-maximal-rectangle) | 2D to 1D conversion |

---

## Easy Problems

### 1. Valid Parentheses

**Problem:** Check if input string has valid opening and closing brackets.

**Example:**
```
Input:  "()[]{}"
Output: True

Input:  "(]"
Output: False

Input:  "([)]"
Output: False

Input:  "{[]}"
Output: True
```

**Solution:**

```python
def is_valid(s: str) -> bool:
    """Check if brackets are valid."""
    stack: list[str] = []
    mapping = {")": "(", "}": "{", "]": "["}

    for char in s:
        if char in mapping.values():
            stack.append(char)
        elif char in mapping:
            if not stack or stack[-1] != mapping[char]:
                return False
            stack.pop()

    return len(stack) == 0
```

**How it works:**

```
Input: "{[]}"

Step 1: '{' → push     Stack: ['{']
Step 2: '[' → push     Stack: ['{', '[']
Step 3: ']' → matches '[' → pop
        Stack: ['{']
Step 4: '}' → matches '{' → pop
        Stack: []

Result: True (empty stack = all matched)
```

**Time:** O(n) | **Space:** O(n)

---

### 2. Min Stack

**Problem:** Design stack that supports push, pop, top, and getMin in O(1).

**Example:**
```
push(-2)  → stack: [-2], min: [-2]
push(0)   → stack: [-2, 0], min: [-2, 0]
push(-3)  → stack: [-2, 0, -3], min: [-2, 0, -3]
getMin()  → returns -3
pop()     → stack: [-2, 0], min: [-2, 0]
top()     → returns 0
getMin()  → returns -2
```

**Solution:**

```python
class MinStack:
    """Stack with O(1) getMin."""

    def __init__(self) -> None:
        self._stack: list[int] = []
        self._min_stack: list[int] = []

    def push(self, val: int) -> None:
        self._stack.append(val)
        if not self._min_stack or val <= self._min_stack[-1]:
            self._min_stack.append(val)

    def pop(self) -> int:
        if not self._stack:
            raise IndexError("Pop from empty stack")
        val = self._stack.pop()
        if val == self._min_stack[-1]:
            self._min_stack.pop()
        return val

    def top(self) -> int:
        if not self._stack:
            raise IndexError("Stack is empty")
        return self._stack[-1]

    def get_min(self) -> int:
        if not self._min_stack:
            raise IndexError("Stack is empty")
        return self._min_stack[-1]
```

**How it works:**

```
push(3):  Stack: [3]     Min: [3]
push(5):  Stack: [3,5]   Min: [3]
push(2):  Stack: [3,5,2] Min: [3,2]
push(1):  Stack: [3,5,2,1] Min: [3,2,1]
pop()     Stack: [3,5,2] Min: [3,2]
get_min() returns 2
```

**Time:** O(1) all operations | **Space:** O(n)

---

### 3. Push, Pop, peekMin

**Problem:** Implement a stack with push, pop, top, and getMin.

**Example:**
```
push(5) → stack: [5]
push(3) → stack: [5, 3]
getMin() → 3
pop() → returns 3
getMin() → 5
```

**Solution:**

```python
class SpecialStack:
    """Stack with minimum tracking."""

    def __init__(self) -> None:
        self._stack: list[int] = []
        self._min: list[int] = []

    def push(self, x: int) -> None:
        self._stack.append(x)
        if not self._min or x <= self._min[-1]:
            self._min.append(x)

    def pop(self) -> int:
        if not self._stack:
            raise IndexError("Stack is empty")
        val = self._stack.pop()
        if val == self._min[-1]:
            self._min.pop()
        return val

    def peek_min(self) -> int:
        if not self._min:
            raise IndexError("Stack is empty")
        return self._min[-1]

    def is_empty(self) -> bool:
        return len(self._stack) == 0
```

**Time:** O(1) all operations | **Space:** O(n)

---

## Medium Problems

### 4. Evaluate Reverse Polish Notation

**Problem:** Evaluate arithmetic expression in postfix notation.

**Example:**
```
Input:  ["2", "1", "+", "3", "*"]
Output: 9  → ((2 + 1) * 3)

Input:  ["4", "13", "5", "/", "+"]
Output: 6  → (4 + (13 / 5))
```

**Solution:**

```python
def eval_rpn(tokens: list[str]) -> int:
    """Evaluate reverse Polish notation."""
    stack: list[int] = []

    for token in tokens:
        if token.lstrip('-').isdigit():
            stack.append(int(token))
        else:
            b = stack.pop()
            a = stack.pop()

            if token == "+":
                stack.append(a + b)
            elif token == "-":
                stack.append(a - b)
            elif token == "*":
                stack.append(a * b)
            elif token == "/":
                stack.append(int(a / b))

    return stack[0]
```

**Step-by-step:**

```
Input: ["2", "1", "+", "3", "*"]

Step 1: "2" → push    Stack: [2]
Step 2: "1" → push    Stack: [2, 1]
Step 3: "+" → pop 1,2 Stack: [3]      (2 + 1 = 3)
Step 4: "3" → push    Stack: [3, 3]
Step 5: "*" → pop 3,3 Stack: [9]      (3 * 3 = 9)

Result: 9
```

**Time:** O(n) | **Space:** O(n)

---

### 5. Generate Parentheses

**Problem:** Generate all valid parentheses combinations for n pairs.

**Example:**
```
Input:  n = 3
Output: ["((()))", "(()())", "(())()", "()(())", "()()()"]
```

**Solution - Backtracking:**

```python
def generate_parentheses(n: int) -> list[str]:
    """Generate all valid parentheses combinations."""
    result: list[str] = []

    def backtrack(current: str, open_count: int, close_count: int) -> None:
        if len(current) == 2 * n:
            result.append(current)
            return

        if open_count < n:
            backtrack(current + "(", open_count + 1, close_count)

        if close_count < open_count:
            backtrack(current + ")", open_count, close_count + 1)

    backtrack("", 0, 0)
    return result
```

**How it works:**

```
n = 2

backtrack("", 0, 0)
├── backtrack("(", 1, 0)
│   ├── backtrack("((", 2, 0)
│   │   └── backtrack("(()", 2, 1)
│   │       └── backtrack("(())", 2, 2) → add to result
│   └── backtrack("()", 1, 1)
│       └── backtrack("()(", 2, 1)
│           └── backtrack("()()", 2, 2) → add to result

Result: ["(())", "()()"]
```

**ASCII Diagram - Decision Tree:**

```
                    ""
                   /    \
                 "("     (can't add ")" - open < close)
                /    \
             "(("     "()"
            /    \       \
         "(()"   "()"    "()("
           |       |        \
        "(())"  "()( )"   "()()"

Result: ["(())", "()()"]
```

**Time:** O(4^n / √n) | **Space:** O(n)

---

### 6. Daily Temperatures

**Problem:** Find number of days until warmer temperature for each day.

**Example:**
```
Input:  [73, 74, 75, 71, 69, 72, 76, 73]
Output: [1, 1, 4, 2, 1, 1, 0, 0]
```

**Solution - Monotonic Stack:**

```python
def daily_temperatures(temperatures: list[int]) -> list[int]:
    """Find days to wait for warmer temperature."""
    n = len(temperatures)
    result = [0] * n
    stack: list[int] = []  # indices of decreasing temperatures

    for i in range(n):
        while stack and temperatures[i] > temperatures[stack[-1]]:
            idx = stack.pop()
            result[idx] = i - idx
        stack.append(i)

    return result
```

**Step-by-step:**

```
temps = [73, 74, 75, 71, 69, 72, 76, 73]

i=0: stack=[0]           (73)
i=1: 74 > 73 → result[0]=1, stack=[1]   (74)
i=2: 75 > 74 → result[1]=1, stack=[2]   (75)
i=3: 71 < 75 → stack=[2,3]
i=4: 69 < 71 → stack=[2,3,4]
i=5: 72 > 69 → result[4]=1
     72 > 71 → result[3]=2
     stack=[2,5]
i=6: 76 > 75 → result[2]=4
     76 > 72 → result[5]=1
     stack=[6]
i=7: 73 < 76 → stack=[6,7]

Result: [1, 1, 4, 2, 1, 1, 0, 0]
```

**Time:** O(n) | **Space:** O(n)

---

### 7. Decode String

**Problem:** Decode encoded string like `3[a2[c]]` → `accaccacc`.

**Example:**
```
Input:  "3[a2[c]]"
Output: "accaccacc"

Input:  "2[abc]3[cd]ef"
Output: "abcabccdcdcdef"
```

**Solution:**

```python
def decode_string(s: str) -> str:
    """Decode the encoded string."""
    stack: list[str | int] = []
    current_num = 0
    current_str = ""

    for char in s:
        if char.isdigit():
            current_num = current_num * 10 + int(char)
        elif char == "[":
            stack.append(current_str)
            stack.append(current_num)
            current_str = ""
            current_num = 0
        elif char == "]":
            num = stack.pop()  # type: ignore
            prev_str = stack.pop()  # type: ignore
            current_str = prev_str + current_str * num  # type: ignore
        else:
            current_str += char

    return current_str
```

**Step-by-step:**

```
Input: "3[a2[c]]"

Step 1: '3' → current_num = 3
Step 2: '[' → push "" and 3, reset
        Stack: ["", 3], current_str = ""
Step 3: 'a' → current_str = "a"
Step 4: '2' → current_num = 2
Step 5: '[' → push "a" and 2, reset
        Stack: ["", 3, "a", 2], current_str = ""
Step 6: 'c' → current_str = "c"
Step 7: ']' → pop 2, "a"
        current_str = "a" + "c" * 2 = "acc"
        Stack: ["", 3]
Step 8: ']' → pop 3, ""
        current_str = "" + "acc" * 3 = "accaccacc"

Result: "accaccacc"
```

**ASCII Diagram:**

```
3[a2[c]]

Outer: 3 × [a2[c]]
Inner: a + 2 × [c]
       a + cc
       acc

Result: 3 × acc = accaccacc
```

**Time:** O(n × max_k) | **Space:** O(n)

---

## Hard Problems

### 8. Largest Rectangle in Histogram

**Problem:** Find area of largest rectangle in histogram.

**Example:**
```
Input:  [2, 1, 5, 6, 2, 3]
Output: 10  (width=2, height=5)
```

**Solution - Monotonic Stack:**

```python
def largest_rectangle_area(heights: list[int]) -> int:
    """Find largest rectangle in histogram."""
    stack: list[int] = []  # indices of increasing heights
    max_area = 0
    heights.append(0)  # sentinel to flush remaining

    for i in range(len(heights)):
        while stack and heights[i] < heights[stack[-1]]:
            h = heights[stack.pop()]
            w = i if not stack else i - stack[-1] - 1
            max_area = max(max_area, h * w)
        stack.append(i)

    heights.pop()  # restore original
    return max_area
```

**Step-by-step:**

```
heights = [2, 1, 5, 6, 2, 3]
Add sentinel: [2, 1, 5, 6, 2, 3, 0]

i=0: stack=[0]
i=1: 1 < 2 → pop 0, h=2, w=1
     max_area=2, stack=[1]
i=2: 5 > 1 → stack=[1,2]
i=3: 6 > 5 → stack=[1,2,3]
i=4: 2 < 6 → pop 3, h=6, w=1 → area=6
     2 < 5 → pop 2, h=5, w=2 → area=10
     2 > 1 → stack=[1,4]
i=5: 3 > 2 → stack=[1,4,5]
i=6: 0 < 3 → pop 5, h=3, w=1 → area=3
     0 < 2 → pop 4, h=2, w=3 → area=6
     0 < 1 → pop 1, h=1, w=6 → area=6

Result: 10
```

**ASCII Diagram:**

```
heights = [2, 1, 5, 6, 2, 3]

    ┌─┐
    │ │ ┌─┐┌─┐
    │ │ │ ││ │
┌─┐ │ │ │ ││ │    ┌─┐
│ │ │ │ │ ││ │ ┌─┐│ │
│ │┌─┐│ │ ││ │ │ ││ │
└─┴┴─┴┴─┴┴─┴┴─┴┴─┴┴─┴─

Height 6: width 1 → area 6
Height 5: width 2 → area 10 ← MAX
Height 2: width 3 → area 6
```

**Time:** O(n) | **Space:** O(n)

---

### 9. Maximal Rectangle

**Problem:** Find maximal rectangle containing only 1s in binary matrix.

**Example:**
```
Input:
["10100",
 "10111",
 "11111",
 "10010"]

Output: 6
```

**Solution - Convert to Histogram:**

```python
def maximal_rectangle(matrix: list[list[str]]) -> int:
    """Find maximal rectangle in binary matrix."""
    if not matrix or not matrix[0]:
        return 0

    rows = len(matrix)
    cols = len(matrix[0])
    heights = [0] * (cols + 1)
    max_area = 0

    for i in range(rows):
        # Update heights
        for j in range(cols):
            if matrix[i][j] == "1":
                heights[j] += 1
            else:
                heights[j] = 0

        # Calculate largest rectangle in histogram
        stack: list[int] = []
        for j in range(cols + 1):
            while stack and heights[j] < heights[stack[-1]]:
                h = heights[stack.pop()]
                w = j if not stack else j - stack[-1] - 1
                max_area = max(max_area, h * w)
            stack.append(j)

    return max_area
```

**How it works:**

```
Row 0: 1 0 1 0 0
       Heights: [1, 0, 1, 0, 0]
       Largest: 1

Row 1: 1 0 1 1 1
       Heights: [2, 0, 2, 1, 1]
       Largest: 3

Row 2: 1 1 1 1 1
       Heights: [3, 1, 3, 2, 2]
       Largest: 6

Row 3: 1 0 0 1 0
       Heights: [4, 0, 0, 3, 0]
       Largest: 4

Max: 6
```

**ASCII Diagram:**

```
Matrix:
1 0 1 0 0
1 0 1 1 1
1 1 1 1 1
1 0 0 1 0

Row 2 histogram:
    ┌─┐ ┌─┐┌─┐┌─┐
┌─┐ │ │ │ ││ ││ │
│ │ │ │ │ ││ ││ │
│ │┌─┐│ ││ ││ ││ │
└─┴┴─┴┴─┴┴─┴┴─┴┴─┴─

Largest rectangle: 3 × 2 = 6
```

**Time:** O(rows × cols) | **Space:** O(cols)

---

## Helper Functions

```python
def create_matrix_from_strings(rows: list[str]) -> list[list[str]]:
    """Create matrix from list of strings."""
    return [list(row) for row in rows]
```

## Testing

```python
def test_stack_problems() -> None:
    # Test Valid Parentheses
    assert is_valid("()") is True
    assert is_valid("()[]{}") is True
    assert is_valid("(]") is False
    assert is_valid("([)]") is False
    assert is_valid("{[]}") is True

    # Test Min Stack
    min_stack = MinStack()
    min_stack.push(-2)
    min_stack.push(0)
    min_stack.push(-3)
    assert min_stack.get_min() == -3
    min_stack.pop()
    assert min_stack.top() == 0
    assert min_stack.get_min() == -2

    # Test Evaluate RPN
    assert eval_rpn(["2", "1", "+", "3", "*"]) == 9
    assert eval_rpn(["4", "13", "5", "/", "+"]) == 6

    # Test Generate Parentheses
    result = generate_parentheses(3)
    assert len(result) == 5
    assert "((()))" in result
    assert "()()()" in result

    # Test Daily Temperatures
    assert daily_temperatures([73, 74, 75]) == [1, 1, 0]
    assert daily_temperatures([73, 72, 71]) == [0, 0, 0]

    # Test Decode String
    assert decode_string("3[a2[c]]") == "accaccacc"
    assert decode_string("2[abc]3[cd]ef") == "abcabccdcdcdef"

    # Test Largest Rectangle
    assert largest_rectangle_area([2, 1, 5, 6, 2, 3]) == 10
    assert largest_rectangle_area([1]) == 1

    # Test Maximal Rectangle
    matrix = [
        ["1", "0", "1", "0", "0"],
        ["1", "0", "1", "1", "1"],
        ["1", "1", "1", "1", "1"],
        ["1", "0", "0", "1", "0"],
    ]
    assert maximal_rectangle(matrix) == 6

    print("All stack problem tests passed!")
```

## Pattern Summary

| Pattern | Problems | Key Insight |
|---------|----------|-------------|
| Matching pairs | Valid Parentheses | Stack for LIFO matching |
| Auxiliary stack | Min Stack | Track minimum separately |
| Postfix evaluation | Eval RPN | Stack for operands |
| Backtracking | Generate Parentheses | Build valid combinations |
| Monotonic stack | Daily Temperatures, Largest Rectangle | Track next greater/smaller |
| Nested structure | Decode String | Stack for nesting levels |
| 2D to 1D | Maximal Rectangle | Convert rows to histograms |

## Tips for Stack Problems

1. **Draw the stack** - Visualize what's in it at each step
2. **Think LIFO** - Last in, first out is key
3. **Use for matching** - Brackets, tags, pairs
4. **Monotonic stack** - For next greater/smaller problems
5. **Auxiliary stack** - Track additional information (min, max)

## Common Mistakes

1. **Pop from empty stack** - Always check before pop/peek
2. **Wrong order in evaluation** - Pop in correct order (b then a)
3. **Not clearing state** - For problems like generate parentheses
4. **Off-by-one in monotonic** - Be careful with width calculation
5. **Forgetting sentinel** - For largest rectangle problem

---

[Back to Top](#)

---

[Back to Index](../README.md) | [Previous](./Monotonic-Stack.md) | [Next](../06-Queue/README.md)
