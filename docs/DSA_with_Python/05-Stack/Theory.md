# Stack Theory

> Understand the LIFO principle and master stack operations with Python implementations.

**Phase:** 2 - Linear Structures | **Time:** 2h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Monotonic-Stack.md)

---

## What is a Stack?

A stack is a linear data structure that follows the **Last-In-First-Out (LIFO)** principle. The last element added is the first to be removed.

### Real-World Analogies

- Stack of plates - add/remove from top only
- Stack of books - last book placed is first removed
- Browser back button - most recent page first
- Undo/redo - reverse chronological order

## LIFO Principle

```
PUSH 1, 2, 3, 4:

    ┌───────┐
    │   4   │  ← TOP (Last In)
    ├───────┤
    │   3   │
    ├───────┤
    │   2   │
    ├───────┤
    │   1   │  ← BOTTOM (First In)
    └───────┘

POP:

    ┌───────┐
    │   3   │  ← TOP (New top)
    ├───────┤
    │   2   │
    ├───────┤
    │   1   │
    └───────┘

    Removed: 4
```

## Core Operations

| Operation | Description | Time |
|-----------|-------------|------|
| push(item) | Add to top | O(1)* |
| pop() | Remove from top | O(1) |
| peek()/top() | View top without removing | O(1) |
| is_empty() | Check if empty | O(1) |
| size() | Number of elements | O(1) |

*O(1) amortized for list, O(1) for deque

### ASCII Diagram - Push Operation

```
BEFORE: [1, 2, 3]

push(4):

    3 ──► 2 ──► 1
         TOP

AFTER: [1, 2, 3, 4]

    4 ──► 3 ──► 2 ──► 1
         TOP
```

### ASCII Diagram - Pop Operation

```
BEFORE: [1, 2, 3, 4]

    4 ──► 3 ──► 2 ──► 1
         TOP

pop() returns 4

AFTER: [1, 2, 3]

    3 ──► 2 ──► 1
         TOP
```

### ASCII Diagram - Peek Operation

```
Stack: [1, 2, 3, 4]

    4 ──► 3 ──► 2 ──► 1
         TOP

peek() returns 4 (stack unchanged)
```

## Python Implementation - List-Based Stack

```python
class Stack:
    """Stack implementation using Python list."""

    def __init__(self) -> None:
        self._items: list[int] = []

    def __len__(self) -> int:
        return len(self._items)

    def __repr__(self) -> str:
        return f"Stack({self._items})"

    def is_empty(self) -> bool:
        return len(self._items) == 0

    def push(self, item: int) -> None:
        self._items.append(item)

    def pop(self) -> int:
        if self.is_empty():
            raise IndexError("Pop from empty stack")
        return self._items.pop()

    def peek(self) -> int:
        if self.is_empty():
            raise IndexError("Peek from empty stack")
        return self._items[-1]

    def size(self) -> int:
        return len(self._items)

    def clear(self) -> None:
        self._items.clear()

    def to_list(self) -> list[int]:
        return self._items.copy()
```

## Python Implementation - Deque-Based Stack

```python
from collections import deque


class DequeStack:
    """Stack implementation using collections.deque."""

    def __init__(self) -> None:
        self._items: deque[int] = deque()

    def __len__(self) -> int:
        return len(self._items)

    def is_empty(self) -> bool:
        return len(self._items) == 0

    def push(self, item: int) -> None:
        self._items.append(item)

    def pop(self) -> int:
        if self.is_empty():
            raise IndexError("Pop from empty stack")
        return self._items.pop()

    def peek(self) -> int:
        if self.is_empty():
            raise IndexError("Peek from empty stack")
        return self._items[-1]

    def size(self) -> int:
        return len(self._items)
```

## Application 1: Balanced Brackets

Check if brackets are properly matched.

```python
def is_balanced(s: str) -> bool:
    """Check if brackets are balanced."""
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
Input: "({[]})"

Step 1: '(' → push     Stack: ['(']
Step 2: '{' → push     Stack: ['(', '{']
Step 3: '[' → push     Stack: ['(', '{', '[']
Step 4: ']' → matches '[' → pop
        Stack: ['(', '{']
Step 5: '}' → matches '{' → pop
        Stack: ['(']
Step 6: ')' → matches '(' → pop
        Stack: []

Result: True (empty stack = balanced)
```

**ASCII Diagram:**

```
Input: ({[]})

    ┌───┐
    │ ) │  ──► matches '('
    ├───┤
    │ ] │  ──► matches '['
    ├───┤
    │ { │  ──► matches '}'
    ├───┤
    │ ( │  ──► matches ')'
    └───┘

All matched! Stack empty at end = balanced
```

## Application 2: Undo/Redo System

```python
class UndoRedoSystem:
    """Simple undo/redo system using stacks."""

    def __init__(self) -> None:
        self._undo_stack: list[str] = []
        self._redo_stack: list[str] = []

    def execute(self, action: str) -> None:
        self._undo_stack.append(action)
        self._redo_stack.clear()

    def undo(self) -> str | None:
        if not self._undo_stack:
            return None

        action = self._undo_stack.pop()
        self._redo_stack.append(action)
        return action

    def redo(self) -> str | None:
        if not self._redo_stack:
            return None

        action = self._redo_stack.pop()
        self._undo_stack.append(action)
        return action

    def get_undo_history(self) -> list[str]:
        return self._undo_stack.copy()

    def get_redo_history(self) -> list[str]:
        return self._redo_stack.copy()
```

**How it works:**

```
execute("Type A")   Undo: [A]        Redo: []
execute("Type B")   Undo: [A, B]     Redo: []
undo()              Undo: [A]        Redo: [B]
undo()              Undo: []         Redo: [B, A]
redo()              Undo: [A]        Redo: [B]
execute("Type C")   Undo: [A, C]     Redo: []  (redo cleared)
```

## Application 3: Expression Evaluation

```python
def evaluate_postfix(expression: list[str]) -> int:
    """Evaluate a postfix expression."""
    stack: list[int] = []

    for token in expression:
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

**How it works:**

```
Postfix: [3, 4, +, 2, *]

Step 1: 3 → push     Stack: [3]
Step 2: 4 → push     Stack: [3, 4]
Step 3: + → pop 3,4  Stack: [7]      (3 + 4 = 7)
Step 4: 2 → push     Stack: [7, 2]
Step 5: * → pop 7,2  Stack: [14]     (7 * 2 = 14)

Result: 14
```

## Application 4: Min Stack

```python
class MinStack:
    """Stack that supports getMin() in O(1)."""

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
push(5):  Stack: [3,5]   Min: [3]      (5 > 3, not pushed to min)
push(2):  Stack: [3,5,2] Min: [3,2]    (2 <= 3, pushed)
push(1):  Stack: [3,5,2,1] Min: [3,2,1] (1 <= 2, pushed)
pop()     Stack: [3,5,2] Min: [3,2]    (1 popped, remove from min)
get_min() returns 2
```

## Application 5: Next Greater Element

```python
def next_greater_element(nums: list[int]) -> list[int]:
    """Find next greater element for each position."""
    n = len(nums)
    result = [-1] * n
    stack: list[int] = []  # stores indices

    for i in range(n):
        while stack and nums[i] > nums[stack[-1]]:
            idx = stack.pop()
            result[idx] = nums[i]
        stack.append(i)

    return result
```

**ASCII Diagram:**

```
nums = [2, 1, 2, 4, 3]

i=0: stack=[], push 0           stack=[0]
i=1: nums[1]=1 < nums[0]=2     stack=[0,1]
i=2: nums[2]=2 > nums[1]=1     → result[1]=2
     nums[2]=2 == nums[0]=2    stack=[0,2]
i=3: nums[3]=4 > nums[2]=2     → result[2]=4
     nums[3]=4 > nums[0]=2     → result[0]=4
     stack=[], push 3           stack=[3]
i=4: nums[4]=3 < nums[3]=4     stack=[3,4]

Result: [4, 2, 4, -1, -1]
```

## Implementation Comparison

| Feature | List | Deque | LifoQueue |
|---------|------|-------|-----------|
| Push | O(1)* | O(1) | O(1) |
| Pop | O(1) | O(1) | O(1) |
| Peek | O(1) | O(1) | O(1) |
| Thread-safe | No | No | Yes |
| Memory | Efficient | Slightly more | Most |

*Amortized O(1)

## Edge Cases

| Case | Description | Handling |
|------|-------------|----------|
| Empty stack | No elements | Check before pop/peek |
| Single element | One element | Pop makes it empty |
| Overflow | Memory limit | Rare in Python |
| Concurrent access | Multiple threads | Use LifoQueue |
| Type mixing | Different types | Type hints help |

## Time Complexity Summary

| Operation | List Stack | Deque Stack |
|-----------|------------|-------------|
| push | O(1)* | O(1) |
| pop | O(1) | O(1) |
| peek | O(1) | O(1) |
| is_empty | O(1) | O(1) |
| size | O(1) | O(1) |
| search | O(n) | O(n) |

## Usage Example

```python
def main() -> None:
    stack = Stack()

    # Push elements
    stack.push(10)
    stack.push(20)
    stack.push(30)
    print(f"Stack: {stack}")
    print(f"Size: {stack.size()}")

    # Peek
    print(f"Top: {stack.peek()}")

    # Pop
    print(f"Popped: {stack.pop()}")
    print(f"After pop: {stack}")

    # Check balanced brackets
    print(f"'{{[]}}' balanced: {is_balanced('{[]}')}")
    print(f"'([)]' balanced: {is_balanced('([)]')}")

    # Min stack
    min_stack = MinStack()
    min_stack.push(3)
    min_stack.push(5)
    min_stack.push(2)
    print(f"Min: {min_stack.get_min()}")

    # Undo/Redo
    system = UndoRedoSystem()
    system.execute("Type A")
    system.execute("Type B")
    print(f"Undo: {system.undo()}")
    print(f"Redo: {system.redo()}")


if __name__ == "__main__":
    main()
```

## Testing

```python
def test_stack() -> None:
    stack = Stack()

    # Test empty stack
    assert stack.is_empty()
    assert len(stack) == 0

    # Test push
    stack.push(10)
    stack.push(20)
    stack.push(30)
    assert not stack.is_empty()
    assert len(stack) == 3

    # Test peek
    assert stack.peek() == 30

    # Test pop
    assert stack.pop() == 30
    assert stack.pop() == 20
    assert len(stack) == 1

    # Test balanced brackets
    assert is_balanced("()") is True
    assert is_balanced("()[]{}") is True
    assert is_balanced("(]") is False
    assert is_balanced("([)]") is False
    assert is_balanced("{[]}") is True

    # Test min stack
    min_stack = MinStack()
    min_stack.push(3)
    min_stack.push(5)
    min_stack.push(2)
    assert min_stack.get_min() == 2
    min_stack.pop()
    assert min_stack.get_min() == 3

    # Test next greater
    assert next_greater_element([2, 1, 2]) == [2, 2, -1]
    assert next_greater_element([1, 2, 3]) == [2, 3, -1]

    print("All stack theory tests passed!")
```

## Common Mistakes

1. **Pop from empty stack** - Always check `is_empty()` first
2. **Peek on empty stack** - Same as pop, check first
3. **Forgetting to clear redo** - On new action, clear redo stack
4. **Wrong bracket matching** - Use mapping dictionary correctly
5. **Off-by-one in postfix** - Pop in correct order (b then a)

## Next Steps

- [Monotonic Stack](./Monotonic-Stack.md) - Advanced pattern for next greater/smaller
- [Problems](./Problems.md) - Practice with real problems

---

[Back to Top](#)

---

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Monotonic-Stack.md)
