# Bit Manipulation: Problems

> 8 problems from Easy to Hard to master bit manipulation techniques.

**Phase:** 4/5 - Algorithms/Advanced | **Time:** 2h

[Back to Index](../README.md) | [Previous](./Basics.md) | [Next](../14-Advanced-DSA/README.md)

---

## Table of Contents

### Easy (3)
1. [Single Number](#1-single-number)
2. [Number of 1 Bits](#2-number-of-1-bits)
3. [Power of Two](#3-power-of-two)

### Medium (3)
4. [Counting Bits](#4-counting-bits)
5. [Reverse Bits](#5-reverse-bits)
6. [Bitwise AND of Numbers Range](#6-bitwise-and-of-numbers-range)

### Hard (2)
7. [Minimum Bit Flips to Convert Number](#7-minimum-bit-flips)
8. [Maximum XOR of Two Numbers in an Array](#8-maximum-xor)

---

## Easy

### 1. Single Number

> Find the element that appears once (all others appear twice).

**Pattern:** XOR all elements

```python
def single_number(nums: list[int]) -> int:
    """
    Find element that appears once (others appear twice).
    
    Args:
        nums: Array where all elements appear twice except one
    
    Returns:
        The single number
    
    Time: O(n)
    Space: O(1)
    """
    result = 0
    for num in nums:
        result ^= num
    return result


# Example
print(single_number([2, 2, 1]))  # 1
print(single_number([4, 1, 2, 1, 2]))  # 4
print(single_number([1]))  # 1
```

**Why XOR Works:**
```
XOR Properties:
  a ^ a = 0     (self-canceling)
  a ^ 0 = a     (identity)
  a ^ b = b ^ a (commutative)

Example: [4, 1, 2, 1, 2]

4 ^ 1 ^ 2 ^ 1 ^ 2
= 4 ^ (1 ^ 1) ^ (2 ^ 2)
= 4 ^ 0 ^ 0
= 4

All pairs cancel, leaving only the unique number!
```

### 2. Number of 1 Bits

> Count the number of '1' bits in the binary representation.

**Pattern:** Brian Kernighan's algorithm

```python
def hamming_weight(n: int) -> int:
    """
    Count number of 1 bits using Brian Kernighan's algorithm.
    
    Args:
        n: Positive integer
    
    Returns:
        Number of set bits
    
    Time: O(k) where k = number of set bits
    Space: O(1)
    """
    count = 0
    while n:
        n &= n - 1  # Clear lowest set bit
        count += 1
    return count


# Example
print(hamming_weight(11))   # 3 (1011)
print(hamming_weight(128))  # 1 (10000000)
print(hamming_weight(2147483645))  # 30
```

**Brian Kernighan's Algorithm:**
```
n = 11 (1011)

Step 1: n = 1011
        n & (n-1) = 1011 & 1010 = 1010
        count = 1

Step 2: n = 1010
        n & (n-1) = 1010 & 1001 = 1000
        count = 2

Step 3: n = 1000
        n & (n-1) = 1000 & 0111 = 0000
        count = 3

Result: 3 bits set

Each iteration clears the lowest set bit.
Loop runs exactly as many times as there are 1s.
```

### 3. Power of Two

> Determine if a number is a power of two.

**Pattern:** Check single bit

```python
def is_power_of_two(n: int) -> bool:
    """
    Check if n is a power of 2.
    
    Args:
        n: Integer to check
    
    Returns:
        True if n is a power of 2
    
    Time: O(1)
    Space: O(1)
    """
    return n > 0 and (n & (n - 1)) == 0


# Example
print(is_power_of_two(1))    # True (2^0)
print(is_power_of_two(16))   # True (2^4)
print(is_power_of_two(3))    # False
print(is_power_of_two(4))    # True (2^2)
print(is_power_of_two(5))    # False
```

**Why It Works:**
```
Powers of 2 in binary have exactly ONE bit set:

1   = 0001
2   = 0010
4   = 0100
8   = 1000
16  = 10000

n - 1 for powers of 2:
1-1 = 0   = 0000
2-1 = 1   = 0001
4-1 = 3   = 0011
8-1 = 7   = 0111
16-1 = 15 = 01111

n & (n-1) always = 0 for powers of 2!

Non-example: 6 (0110)
6-1 = 5 (0101)
6 & 5 = 0100 != 0 -> Not power of 2
```

---

## Medium

### 4. Counting Bits

> Count number of 1 bits for each number from 0 to n.

**Pattern:** Dynamic programming with bit manipulation

```python
def count_bits(n: int) -> list[int]:
    """
    Count 1 bits for each number 0 to n.
    
    Args:
        n: Upper bound (inclusive)
    
    Returns:
        List where result[i] = number of 1 bits in i
    
    Time: O(n)
    Space: O(n)
    """
    result = [0] * (n + 1)
    
    for i in range(1, n + 1):
        result[i] = result[i >> 1] + (i & 1)
    
    return result


# Example
print(count_bits(5))  # [0, 1, 1, 2, 1, 2]
```

**DP Approach Visualization:**
```
i:     0  1  2  3  4  5
bits:  0  1  1  2  1  2
bin:  00 01 10 11 100 101

result[0] = 0
result[1] = result[0] + (1 & 1) = 0 + 1 = 1
result[2] = result[1] + (2 & 1) = 1 + 0 = 1
result[3] = result[1] + (3 & 1) = 1 + 1 = 2
result[4] = result[2] + (4 & 1) = 1 + 0 = 1
result[5] = result[2] + (5 & 1) = 1 + 1 = 2

Pattern: i >> 1 = i // 2 (right shift = divide by 2)
         i & 1 = i % 2 (last bit = parity)
```

**Alternative: Brian Kernighan's**
```python
def count_bits_bk(n: int) -> list[int]:
    """Alternative using Brian Kernighan's for each number."""
    result = [0] * (n + 1)
    
    for i in range(1, n + 1):
        count = 0
        num = i
        while num:
            num &= num - 1
            count += 1
        result[i] = count
    
    return result
```

### 5. Reverse Bits

> Reverse bits of a 32-bit unsigned integer.

**Pattern:** Bit-by-bit reversal

```python
def reverse_bits(n: int) -> int:
    """
    Reverse bits of 32-bit unsigned integer.
    
    Args:
        n: 32-bit unsigned integer
    
    Returns:
        Integer with reversed bits
    
    Time: O(32) = O(1)
    Space: O(1)
    """
    result = 0
    
    for _ in range(32):
        result = (result << 1) | (n & 1)
        n >>= 1
    
    return result


# Example
print(reverse_bits(43261596))   # 964176192
print(reverse_bits(4294967293)) # 3221225471
```

**Step-by-Step Visualization:**
```
n = 43261596 = 00000010100101000001111010011100

Reverse each bit:
Position:  31 30 29 ... 2  1  0
Original:   0  0  0     1  0  0
Reversed:   0  0  1     0  0  0

Process:
  result = 0
  
  Iteration 1: n & 1 = 0, result = 00, n >>= 1
  Iteration 2: n & 1 = 0, result = 000, n >>= 1
  Iteration 3: n & 1 = 1, result = 0001, n >>= 1
  ...continues for 32 iterations...
  
  Final result = 964176192
```

### 6. Bitwise AND of Numbers Range

> Calculate bitwise AND of all numbers in range [left, right].

**Pattern:** Find common prefix

```python
def range_bitwise_and(left: int, right: int) -> int:
    """
    Bitwise AND of all numbers in [left, right].
    
    Args:
        left: Range start
        right: Range end
    
    Returns:
        Bitwise AND of all numbers in range
    
    Time: O(log n)
    Space: O(1)
    """
    shift = 0
    
    while left != right:
        left >>= 1
        right >>= 1
        shift += 1
    
    return left << shift


# Example
print(range_bitwise_and(5, 7))   # 4
print(range_bitwise_and(0, 1))   # 0
print(range_bitwise_and(1, 2147483647))  # 0
```

**Why It Works:**
```
Numbers: 5 (101), 6 (110), 7 (111)

AND all: 101 & 110 & 111 = 100 = 4

The key insight:
  AND reduces the range
  Numbers in [5, 7] share prefix "1" at bit 2
  Bits below vary (01, 10, 11) -> AND to 00

Algorithm: Find common prefix, append zeros

left  = 5 (101)
right = 7 (111)

Step 1: left >>= 1 = 10, right >>= 1 = 11
Step 2: left >>= 1 = 01, right >>= 1 = 01
Now left == right = 01

Result = 01 << 2 = 100 = 4
```

---

## Hard

### 7. Minimum Bit Flips to Convert Number

> Find minimum number of bit flips to convert start to goal.

**Pattern:** XOR + count bits

```python
def min_bit_flips(start: int, goal: int) -> int:
    """
    Count minimum bit flips to convert start to goal.
    
    Args:
        start: Starting number
        goal: Target number
    
    Returns:
        Minimum number of bit flips
    
    Time: O(1) for 32-bit numbers
    Space: O(1)
    """
    xor = start ^ goal
    count = 0
    
    while xor:
        xor &= xor - 1  # Brian Kernighan's
        count += 1
    
    return count


# Example
print(min_bit_flips(10, 20))  # 3
print(min_bit_flips(7, 10))   # 3
```

**Why XOR + Count:**
```
start = 10 = 1010
goal  = 20 = 10100

XOR = 1010 ^ 10100 = 11110

XOR tells us which bits DIFFER:
  Bit 1: 1 (flip needed)
  Bit 2: 1 (flip needed)
  Bit 3: 1 (flip needed)
  Bit 4: 1 (flip needed)

Count set bits in XOR = number of flips needed

11110 has 4 set bits -> 4 flips? Let's verify:
  10 = 01010
  20 = 10100
  Bits that differ: positions 1, 2, 3, 4
  Actually: 10 = 01010, 20 = 10100
  XOR = 11110 -> 4 bits differ

Wait, let's recalculate:
  10 = 01010
  20 = 10100
  
  Position 4: 0 vs 1 -> differ
  Position 3: 1 vs 0 -> differ
  Position 2: 0 vs 1 -> differ
  Position 1: 1 vs 0 -> differ
  Position 0: 0 vs 0 -> same
  
  4 flips needed -> 4 set bits in XOR
```

### 8. Maximum XOR of Two Numbers in an Array

> Find maximum XOR of any two numbers in the array.

**Pattern:** Bitwise trie / Greedy bit construction

```python
def find_maximum_xor(nums: list[int]) -> int:
    """
    Find maximum XOR of any two numbers in array.
    
    Args:
        nums: Array of non-negative integers
    
    Returns:
        Maximum XOR value
    
    Time: O(n * 32) = O(n)
    Space: O(n * 32) for trie
    """
    # Build trie of binary representations
    root = {}
    
    for num in nums:
        node = root
        for i in range(31, -1, -1):
            bit = (num >> i) & 1
            if bit not in node:
                node[bit] = {}
            node = node[bit]
    
    # For each number, find max XOR using trie
    max_xor = 0
    
    for num in nums:
        node = root
        current_xor = 0
        
        for i in range(31, -1, -1):
            bit = (num >> i) & 1
            desired = 1 - bit  # We want opposite bit for max XOR
            
            if desired in node:
                current_xor |= (1 << i)
                node = node[desired]
            else:
                node = node[bit]
        
        max_xor = max(max_xor, current_xor)
    
    return max_xor


# Example
print(find_maximum_xor([3, 10, 5, 25, 2, 8]))  # 28
print(find_maximum_xor([14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]))  # 127
```

**Trie Approach:**
```
nums = [3, 10, 5, 25]

Binary representations:
  3  = 00011
  10 = 01010
  5  = 00101
  25 = 11001

Build trie:
        root
       /    \
      0      1
     / \      \
    0   1      1
   /   / \      \
  0   0   1      0
 / \   \   \      \
0   1   0   1      1
|   |   |   |      |
3  10   5  ??     25

For each number, traverse trie choosing opposite bits:
  3 (00011): Try 11001 -> 3 ^ 25 = 28
  10 (01010): Try 10101 -> 10 ^ ? 
  5 (00101): Try 11010 -> 5 ^ 25 = 28
  25 (11001): Try 00110 -> 25 ^ ?

Maximum XOR = 28 (3 ^ 25 = 00011 ^ 11001 = 11010 = 28)
```

**Greedy Bit Construction (Alternative):**
```python
def find_maximum_xor_greedy(nums: list[int]) -> int:
    """Greedy approach: build answer bit by bit."""
    max_val = max(nums)
    if max_val == 0:
        return 0
    
    # Find highest bit position
    bit_length = max_val.bit_length()
    
    max_xor = 0
    mask = 0
    
    for i in range(bit_length - 1, -1, -1):
        mask |= (1 << i)
        prefixes = {num & mask for num in nums}
        
        candidate = max_xor | (1 << i)
        
        for prefix in prefixes:
            if (prefix ^ candidate) in prefixes:
                max_xor = candidate
                break
    
    return max_xor
```

---

## Summary

| # | Problem | Pattern | Difficulty |
|---|---------|---------|------------|
| 1 | Single Number | XOR cancellation | Easy |
| 2 | Number of 1 Bits | Brian Kernighan's | Easy |
| 3 | Power of Two | n & (n-1) == 0 | Easy |
| 4 | Counting Bits | DP with bit shift | Medium |
| 5 | Reverse Bits | Bit-by-bit reversal | Medium |
| 6 | Bitwise AND Range | Common prefix | Medium |
| 7 | Minimum Bit Flips | XOR + count | Hard |
| 8 | Maximum XOR | Trie / Greedy | Hard |

---

## Next Steps

Continue to [14-Advanced-DSA](../14-Advanced-DSA/README.md) for advanced topics.

---

*Total estimated time: 2 hours*
