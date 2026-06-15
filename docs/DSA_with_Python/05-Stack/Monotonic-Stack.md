# Monotonic Stack

> Master the powerful pattern for solving next greater/smaller element problems.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./Theory.md) | [Next](./Problems.md)

---

## What is a Monotonic Stack?

A monotonic stack is a stack where elements are either always increasing or always decreasing from bottom to top.

### Two Types

| Type | Order | Use Case |
|------|-------|----------|
| Increasing | Bottom ≤ Top | Next smaller element |
| Decreasing | Bottom ≥ Top | Next greater element |

## ASCII Diagram - Monotonic Decreasing Stack

```
Finding next greater element:

Array: [2, 1, 2, 4, 3]

Processing 2:           Processing 1:
    ┌───┐                  ┌───┐
    │ 2 │                  │ 1 │
    └───┘                  ├───┤
                           │ 2 │
                           └───┘

Processing 2:           Processing 4:
    ┌───┐                      ┌───┐
    │ 2 │                      │ 4 │
    ├───┤                      ├───┤
    │ 1 │  ← 1 pops (2>1)     │ 2 │  ← 2 pops (4>2)
    ├───┤                      └───┘
    │ 2 │  ← 2 stays (2==2)
    └───┘

Processing 3:
    ┌───┐
    │ 3 │
    ├───┤
    │ 2 │  ← 2 stays (3>2 but 2 was already processed)
    └───┘
```

## How It Works

### Decreasing Stack (Next Greater Element)

```python
def next_greater_element(nums: list[int]) -> list[int]:
    """Find next greater element for each position."""
    n = len(nums)
    result = [-1] * n
    stack: list[int] = []  # stores indices

    for i in range(n):
        # Pop elements smaller than current
        while stack and nums[i] > nums[stack[-1]]:
            idx = stack.pop()
            result[idx] = nums[i]
        stack.append(i)

    return result
```

**Step-by-step:**

```
nums = [2, 1, 2, 4, 3]
result = [-1, -1, -1, -1, -1]
stack = []

i=0: stack empty, push 0
     stack=[0]

i=1: nums[1]=1 < nums[0]=2, push 1
     stack=[0,1]

i=2: nums[2]=2 > nums[stack[-1]]=nums[1]=1
     → pop 1, result[1]=2
     nums[2]=2 == nums[0]=2, push 2
     stack=[0,2]

i=3: nums[3]=4 > nums[stack[-1]]=nums[2]=2
     → pop 2, result[2]=4
     nums[3]=4 > nums[0]=2
     → pop 0, result[0]=4
     stack empty, push 3
     stack=[3]

i=4: nums[4]=3 < nums[3]=4, push 4
     stack=[3,4]

Final: result=[4, 2, 4, -1, -1]
```

### Increasing Stack (Next Smaller Element)

```python
def next_smaller_element(nums: list[int]) -> list[int]:
    """Find next smaller element for each position."""
    n = len(nums)
    result = [-1] * n
    stack: list[int] = []  # stores indices

    for i in range(n):
        # Pop elements larger than current
        while stack and nums[i] < nums[stack[-1]]:
            idx = stack.pop()
            result[idx] = nums[i]
        stack.append(i)

    return result
```

**Step-by-step:**

```
nums = [4, 2, 5, 1, 3]
result = [2, 1, 1, -1, -1]
stack = []

i=0: stack empty, push 0
     stack=[0]

i=1: nums[1]=2 < nums[0]=4
     → pop 0, result[0]=2
     stack empty, push 1
     stack=[1]

i=2: nums[2]=5 > nums[1]=2, push 2
     stack=[1,2]

i=3: nums[3]=1 < nums[stack[-1]]=nums[2]=5
     → pop 2, result[2]=1
     nums[3]=1 < nums[1]=2
     → pop 1, result[1]=1
     stack empty, push 3
     stack=[3]

i=4: nums[4]=3 > nums[3]=1, push 4
     stack=[3,4]

Final: result=[2, 1, 1, -1, -1]
```

## Circular Array Version

For circular arrays, iterate through array twice.

```python
def next_greater_circular(nums: list[int]) -> list[int]:
    """Find next greater element in circular array."""
    n = len(nums)
    result = [-1] * n
    stack: list[int] = []  # stores indices

    for i in range(2 * n):
        while stack and nums[i % n] > nums[stack[-1] % n]:
            idx = stack.pop()
            result[idx % n] = nums[i % n]
        if i < n:
            stack.append(i)

    return result
```

**How it works:**

```
nums = [1, 2, 1]  (circular)

Index: 0  1  2  0  1  2
Value: 1  2  1  1  2  1

i=0: push 0              stack=[0]
i=1: nums[1]=2 > nums[0]=1
     → pop 0, result[0]=2
     push 1              stack=[1]
i=2: nums[2]=1 < nums[1]=2
     push 2              stack=[1,2]
i=3: nums[0]=1 < nums[2]=1 (not strictly greater)
     skip
i=4: nums[1]=2 > nums[2]=1
     → pop 2, result[2]=2
     nums[1]=2 > nums[1]=2 (not strictly greater)
     skip
i=5: done

Result: [2, -1, 2]
```

## Problem: Daily Temperatures

Find how many days until warmer temperature.

```python
def daily_temperatures(temperatures: list[int]) -> list[int]:
    """Find days to wait for warmer temperature."""
    n = len(temperatures)
    result = [0] * n
    stack: list[int] = []  # indices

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

i=0: stack=[0]
i=1: 74 > 73 → result[0]=1, stack=[1]
i=2: 75 > 74 → result[1]=1, stack=[2]
i=3: 71 < 75 → stack=[2,3]
i=4: 69 < 71 → stack=[2,3,4]
i=5: 72 > 69 → result[4]=1
     72 > 71 → result[3]=2
     72 < 75 → stack=[2,5]
i=6: 76 > 75 → result[2]=4
     76 > 72 → result[5]=1
     stack=[6]
i=7: 73 < 76 → stack=[6,7]

Result: [1, 1, 4, 2, 1, 1, 0, 0]
```

## Problem: Trapping Rain Water

Calculate trapped water between bars.

```python
def trap(height: list[int]) -> int:
    """Calculate trapped rain water."""
    if not height:
        return 0

    stack: list[int] = []  # indices of decreasing bars
    water = 0

    for i in range(len(height)):
        while stack and height[i] > height[stack[-1]]:
            bottom = stack.pop()
            if not stack:
                break

            width = i - stack[-1] - 1
            h = min(height[i], height[stack[-1]]) - height[bottom]
            water += width * h

        stack.append(i)

    return water
```

**ASCII Diagram:**

```
height = [0,1,0,2,1,0,1,3,2,1,2,1]

    │         ┌─┐
    │    ┌─┐  │ │        ┌─┐  ┌─┐
    │    │ │  │ │  ┌─┐   │ │  │ │
    │ ┌─┐│ │  │ │  │ │┌─┐│ │  │ │
    │ │ ││ │┌─┐│ │┌─┐││ ││ │┌─┐│ │
    └─┴─┴┴─┴┴─┴┴─┴┴─┴┴─┴┴─┴┴─┴┴─┴─

Water trapped: 6 units
```

**How it works:**

```
At each bar:
- Find first taller bar to left (using stack)
- Find first taller bar to right (current bar)
- Water = min(left_height, right_height) - current_height
```

## Problem: Largest Rectangle in Histogram

Find largest rectangle area.

```python
def largest_rectangle_area(heights: list[int]) -> int:
    """Find largest rectangle in histogram."""
    stack: list[int] = []  # indices of increasing heights
    max_area = 0
    heights.append(0)  # sentinel

    for i in range(len(heights)):
        while stack and heights[i] < heights[stack[-1]]:
            h = heights[stack.pop()]
            w = i if not stack else i - stack[-1] - 1
            max_area = max(max_area, h * w)
        stack.append(i)

    heights.pop()  # restore
    return max_area
```

**ASCII Diagram:**

```
heights = [2,1,5,6,2,3]

    ┌─┐
    │ │ ┌─┐┌─┐
    │ │ │ ││ │
┌─┐ │ │ │ ││ │    ┌─┐
│ │ │ │ │ ││ │ ┌─┐│ │
│ │┌─┐│ │ ││ │ │ ││ │
└─┴┴─┴┴─┴┴─┴┴─┴┴─┴┴─┴─

Largest rectangle: 10 (width=2, height=5)
```

## Template

```python
def monotonic_stack_template(nums: list[int]) -> list[int]:
    """Template for monotonic stack problems."""
    n = len(nums)
    result = [-1] * n
    stack: list[int] = []  # typically stores indices

    for i in range(n):
        # Change condition for increasing/decreasing
        while stack and nums[i] > nums[stack[-1]]:  # decreasing
            idx = stack.pop()
            result[idx] = nums[i]  # or i for index difference
        stack.append(i)

    return result
```

## When to Use

| Pattern | Stack Type | Example |
|---------|------------|---------|
| Next greater element | Decreasing | [2,1,2,4,3] → [4,2,4,-1,-1] |
| Next smaller element | Increasing | [4,2,5,1,3] → [2,1,1,-1,-1] |
| Daily temperatures | Decreasing | Days until warmer |
| Trapping rain water | Decreasing | Water between bars |
| Largest rectangle | Increasing | Histogram area |

## Time Complexity

| Problem | Time | Space |
|---------|------|-------|
| Next greater element | O(n) | O(n) |
| Next smaller element | O(n) | O(n) |
| Daily temperatures | O(n) | O(n) |
| Trapping rain water | O(n) | O(n) |
| Largest rectangle | O(n) | O(n) |

## Usage Example

```python
def main() -> None:
    # Next greater element
    nums = [2, 1, 2, 4, 3]
    print(f"Next greater: {next_greater_element(nums)}")
    # Output: [4, 2, 4, -1, -1]

    # Next smaller element
    nums = [4, 2, 5, 1, 3]
    print(f"Next smaller: {next_smaller_element(nums)}")
    # Output: [2, 1, 1, -1, -1]

    # Daily temperatures
    temps = [73, 74, 75, 71, 69, 72, 76, 73]
    print(f"Daily temps: {daily_temperatures(temps)}")
    # Output: [1, 1, 4, 2, 1, 1, 0, 0]

    # Trapping rain water
    height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]
    print(f"Water trapped: {trap(height)}")
    # Output: 6

    # Largest rectangle
    heights = [2, 1, 5, 6, 2, 3]
    print(f"Largest rectangle: {largest_rectangle_area(heights)}")
    # Output: 10


if __name__ == "__main__":
    main()
```

## Testing

```python
def test_monotonic_stack() -> None:
    # Next greater element
    assert next_greater_element([2, 1, 2]) == [2, 2, -1]
    assert next_greater_element([1, 2, 3]) == [2, 3, -1]
    assert next_greater_element([3, 2, 1]) == [-1, -1, -1]

    # Next smaller element
    assert next_smaller_element([4, 2, 5]) == [2, -1, -1]
    assert next_smaller_element([1, 2, 3]) == [-1, -1, -1]

    # Daily temperatures
    assert daily_temperatures([73, 74, 75]) == [1, 1, 0]
    assert daily_temperatures([73, 72, 71]) == [0, 0, 0]

    # Trapping rain water
    assert trap([]) == 0
    assert trap([1]) == 0
    assert trap([1, 2]) == 0
    assert trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) == 6

    # Largest rectangle
    assert largest_rectangle_area([1]) == 1
    assert largest_rectangle_area([2, 1, 2]) == 3
    assert largest_rectangle_area([2, 1, 5, 6, 2, 3]) == 10

    print("All monotonic stack tests passed!")
```

## Common Mistakes

1. **Wrong stack type** - Decreasing for next greater, increasing for next smaller
2. **Storing values vs indices** - Usually store indices for distance calculation
3. **Off-by-one** - Be careful with width calculation
4. **Circular array** - Iterate 2n times, not n
5. **Sentinel values** - Adding 0 at end for largest rectangle

## Tips

1. **Draw the stack** - Visualize what's happening at each step
2. **Store indices** - More flexible than storing values
3. **Think about pop condition** - When does an element get its answer?
4. **Use sentinel** - For problems like largest rectangle
5. **Practice patterns** - Most problems are variations of templates

---

[Back to Top](#)

---

[Back to Index](../README.md) | [Previous](./Theory.md) | [Next](./Problems.md)
