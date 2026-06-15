# Bit Manipulation: Basics & Foundations

> Understand binary numbers, bitwise operations, and common bit tricks.

**Phase:** 4/5 - Algorithms/Advanced | **Time:** 1h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Problems.md)

---

## Table of Contents

1. [Binary Numbers](#binary-numbers)
2. [Bitwise Operations](#bitwise-operations)
3. [Bit Masks](#bit-masks)
4. [Common Bit Tricks](#common-bit-tricks)
5. [Python Bitwise Operations](#python-bitwise-operations)
6. [ASCII Diagrams & Visualizations](#ascii-diagrams--visualizations)

---

## Binary Numbers

### What is Binary?

Binary is a base-2 number system using only 0 and 1. Each digit is called a **bit**.

```
Decimal (Base 10) → Binary (Base 2)

0  → 0000
1  → 0001
2  → 0010
3  → 0011
4  → 0100
5  → 0101
6  → 0110
7  → 0111
8  → 1000
9  → 1001
10 → 1010
15 → 1111
16 → 10000
```

### Binary Place Values

```
Binary:     1   0   1   1   0   1   0   1
Position:   7   6   5   4   3   2   1   0
Value:    128  64  32  16   8   4   2   1

Decimal = 1×128 + 0×64 + 1×32 + 1×16 + 0×8 + 1×4 + 0×2 + 1×1
        = 128 + 32 + 16 + 4 + 1
        = 181
```

### Binary Conversion

```python
def decimal_to_binary(n: int) -> str:
    """Convert decimal to binary string."""
    if n == 0:
        return "0"
    
    result = []
    while n > 0:
        result.append(str(n % 2))
        n //= 2
    
    return ''.join(reversed(result))


def binary_to_decimal(binary: str) -> int:
    """Convert binary string to decimal."""
    result = 0
    for bit in binary:
        result = result * 2 + int(bit)
    return result


# Examples
print(decimal_to_binary(181))  # "10110101"
print(binary_to_decimal("10110101"))  # 181
```

### Binary Representation in Python

```python
n = 42

# Different representations
print(bin(n))      # '0b101010' (binary with 0b prefix)
print(oct(n))      # '0o52' (octal)
print(hex(n))      # '0x2a' (hexadecimal)

# Format without prefix
print(f"{n:b}")    # '101010'
print(f"{n:08b}")  # '00101010' (8-bit with leading zeros)

# Back to integer
print(int('101010', 2))  # 42
```

---

## Bitwise Operations

### AND (`&`)

Both bits must be 1 for result to be 1.

```
  1 0 1 1   (11)
& 1 1 0 1   (13)
---------
  1 0 0 1   (9)
```

```python
def bitwise_and(a: int, b: int) -> int:
    """Perform bitwise AND."""
    return a & b

# Examples
print(11 & 13)   # 9  (1011 & 1101 = 1001)
print(5 & 3)     # 1  (0101 & 0011 = 0001)
print(7 & 3)     # 3  (0111 & 0011 = 0011)
```

**Use Cases:**
- Check if bit is set: `n & (1 << k) != 0`
- Clear bits: `n & mask`
- Check even/odd: `n & 1 == 0` (even)

### OR (`|`)

At least one bit must be 1 for result to be 1.

```
  1 0 1 1   (11)
| 1 1 0 1   (13)
---------
  1 1 1 1   (15)
```

```python
def bitwise_or(a: int, b: int) -> int:
    """Perform bitwise OR."""
    return a | b

# Examples
print(11 | 13)   # 15 (1011 | 1101 = 1111)
print(5 | 3)     # 7  (0101 | 0011 = 0111)
print(8 | 3)     # 11 (1000 | 0011 = 1011)
```

**Use Cases:**
- Set bit: `n | (1 << k)`
- Combine flags: `flags | NEW_FLAG`
- Create mask: `mask | bit`

### XOR (`^`)

Bits must be different for result to be 1.

```
  1 0 1 1   (11)
^ 1 1 0 1   (13)
---------
  0 1 1 0   (6)
```

```python
def bitwise_xor(a: int, b: int) -> int:
    """Perform bitwise XOR."""
    return a ^ b

# Examples
print(11 ^ 13)   # 6  (1011 ^ 1101 = 0110)
print(5 ^ 3)     # 6  (0101 ^ 0011 = 0110)
print(7 ^ 7)     # 0  (same numbers XOR to 0)
```

**Use Cases:**
- Find unique element: XOR all, duplicates cancel
- Swap without temp: `a ^= b; b ^= a; a ^= b`
- Toggle bits: `n ^ mask`
- Find missing number: XOR 1..n with array

### NOT (`~`)

Inverts all bits (two's complement).

```
~ 1 0 1 1   (11)
---------
  0 1 0 0   (-12 in 4-bit, -12 in Python)
```

```python
def bitwise_not(a: int) -> int:
    """Perform bitwise NOT."""
    return ~a

# Examples
print(~5)    # -6 (inverts all bits)
print(~0)    # -1
print(~(-1)) # 0
```

**Note:** Python uses arbitrary-precision integers, so `~n = -(n+1)`

### Left Shift (`<<`)

Shifts bits left, filling with 0s on right.

```
  1 0 1 1   (11)
<<     2
---------
1 0 1 1 0 0   (44)
```

```python
def left_shift(a: int, positions: int) -> int:
    """Perform left shift."""
    return a << positions

# Examples
print(11 << 2)   # 44  (101100 = 32+8+4)
print(1 << 4)    # 16  (10000)
print(5 << 1)    # 10  (1010)
```

**Effect:** `n << k = n × 2^k`

### Right Shift (`>>`)

Shifts bits right, discarding bits on right.

```
  1 0 1 1   (11)
>>     2
---------
      1 0   (2)
```

```python
def right_shift(a: int, positions: int) -> int:
    """Perform right shift."""
    return a >> positions

# Examples
print(11 >> 2)   # 2  (10 = 2)
print(16 >> 4)   # 1  (1 = 1)
print(10 >> 1)   # 5  (101 = 5)
```

**Effect:** `n >> k = n // 2^k` (integer division)

---

## Bit Masks

A **bit mask** is an integer used to select specific bits from another integer.

### Creating Masks

```python
def create_mask(bits: int) -> int:
    """Create a mask with specified bits set."""
    return (1 << bits) - 1

# Examples
print(create_mask(3))   # 7  (0b111)
print(create_mask(4))   # 15 (0b1111)
print(create_mask(8))   # 255 (0b11111111)
```

### Common Mask Patterns

```
Single bit:     00010000  = 1 << 4
All ones (8):   11111111  = (1 << 8) - 1 = 255
Lower n bits:   00001111  = (1 << n) - 1
Upper n bits:   11110000  = ~((1 << n) - 1)
Alternating:    10101010  = 0xAA
```

```python
# Create various masks
def demonstrate_masks() -> None:
    """Show common bit mask patterns."""
    
    # Single bit mask
    mask = 1 << 3  # Bit 3 set
    print(f"Single bit (3): {mask:08b}")  # 00001000
    
    # All lower bits
    mask = (1 << 8) - 1  # All 8 bits set
    print(f"All 8 bits:     {mask:08b}")  # 11111111
    
    # Lower 4 bits
    mask = (1 << 4) - 1
    print(f"Lower 4 bits:   {mask:08b}")  # 00001111
    
    # Upper 4 bits
    mask = ~((1 << 4) - 1) & 0xFF
    print(f"Upper 4 bits:   {mask:08b}")  # 11110000
    
    # Alternating bits
    mask = 0xAA
    print(f"Alternating:    {mask:08b}")  # 10101010


demonstrate_masks()
```

### Using Masks for Bit Operations

```python
# Set bit k
def set_bit(n: int, k: int) -> int:
    """Set bit at position k to 1."""
    return n | (1 << k)

# Clear bit k
def clear_bit(n: int, k: int) -> int:
    """Clear bit at position k to 0."""
    return n & ~(1 << k)

# Toggle bit k
def toggle_bit(n: int, k: int) -> int:
    """Toggle bit at position k."""
    return n ^ (1 << k)

# Check bit k
def check_bit(n: int, k: int) -> bool:
    """Check if bit at position k is set."""
    return bool(n & (1 << k))

# Examples
n = 0b10110100
print(f"Original:     {n:08b}")
print(f"Set bit 0:    {set_bit(n, 0):08b}")
print(f"Clear bit 5:  {clear_bit(n, 5):08b}")
print(f"Toggle bit 3: {toggle_bit(n, 3):08b}")
print(f"Check bit 6:  {check_bit(n, 6)}")
```

---

## Common Bit Tricks

### Trick 1: Check if Number is Power of 2

```python
def is_power_of_two(n: int) -> bool:
    """Check if n is a power of 2."""
    return n > 0 and (n & (n - 1)) == 0

# Why it works:
# Power of 2 has exactly one bit set
# n - 1 flips all bits up to and including that bit
# n & (n - 1) = 0 for powers of 2

# Examples:
# n = 8 (1000), n-1 = 7 (0111), 1000 & 0111 = 0 ✓
# n = 6 (0110), n-1 = 5 (0101), 0110 & 0101 = 0100 ≠ 0 ✗
```

### Trick 2: Isolate Lowest Set Bit

```python
def lowest_set_bit(n: int) -> int:
    """Isolate the lowest set bit."""
    return n & (-n)

# Why it works:
# -n is two's complement (flip all bits, add 1)
# This leaves only the lowest set bit

# Examples:
# n = 12 (1100), -n = ...0100, 1100 & 0100 = 0100
# n = 10 (1010), -n = ...0110, 1010 & 0110 = 0010
```

### Trick 3: Count Set Bits (Brian Kernighan's)

```python
def count_set_bits(n: int) -> int:
    """Count number of 1 bits using Brian Kernighan's algorithm."""
    count = 0
    while n:
        n &= n - 1  # Clear lowest set bit
        count += 1
    return count

# Why it works:
# n & (n-1) clears the lowest set bit
# Each iteration clears one bit
# Loop runs exactly as many times as there are set bits

# Example:
# n = 13 (1101)
# n & (n-1) = 1101 & 1100 = 1100 (count=1)
# n & (n-1) = 1100 & 1011 = 1000 (count=2)
# n & (n-1) = 1000 & 0111 = 0000 (count=3)
# Done! 3 set bits
```

### Trick 4: Find Missing Number

```python
def find_missing_number(nums: list[int]) -> int:
    """Find missing number in 0 to n range."""
    result = len(nums)
    for i, num in enumerate(nums):
        result ^= i ^ num
    return result

# Why it works:
# XOR of same numbers = 0
# XOR of i with nums[i] cancels out for present numbers
# Only missing number remains

# Example: nums = [0, 1, 3, 4] (missing 2)
# result = 4 ^ (0^0) ^ (1^1) ^ (2^3) ^ (3^4)
#        = 4 ^ 0 ^ 0 ^ 1 ^ 7
#        = 2
```

### Trick 5: Swap Without Temp

```python
def swap(a: int, b: int) -> tuple[int, int]:
    """Swap two numbers without temporary variable."""
    a ^= b
    b ^= a
    a ^= b
    return a, b

# Step by step:
# a = a ^ b
# b = b ^ a = b ^ (a ^ b) = a
# a = a ^ b = (a ^ b) ^ a = b
```

### Trick 6: Check if Number is Odd

```python
def is_odd(n: int) -> bool:
    """Check if number is odd using bit operation."""
    return bool(n & 1)

# Why it works:
# Last bit determines odd/even
# n & 1 extracts last bit
# Odd numbers have last bit = 1
```

### Trick 7: Fast Multiply/Divide by 2

```python
def fast_multiply(a: int, b: int) -> int:
    """Multiply by 2 using left shift."""
    return a << 1  # a * 2

def fast_divide(a: int, b: int) -> int:
    """Divide by 2 using right shift."""
    return a >> 1  # a // 2

# Generalization:
# Multiply by 2^k: a << k
# Divide by 2^k: a >> k
```

### Trick 8: Generate All Subsets Using Bitmask

```python
def all_subsets(nums: list[int]) -> list[list[int]]:
    """Generate all subsets using bitmasks."""
    n = len(nums)
    result: list[list[int]] = []
    
    for mask in range(1 << n):  # 0 to 2^n - 1
        subset = []
        for i in range(n):
            if mask & (1 << i):  # Check if bit i is set
                subset.append(nums[i])
        result.append(subset)
    
    return result

# Example: nums = [1, 2, 3]
# mask 0: 000 → []
# mask 1: 001 → [1]
# mask 2: 010 → [2]
# mask 3: 011 → [1, 2]
# mask 4: 100 → [3]
# mask 5: 101 → [1, 3]
# mask 6: 110 → [2, 3]
# mask 7: 111 → [1, 2, 3]
```

---

## Python Bitwise Operations

### Operator Precedence

```
~ (NOT)        Highest
<< >> (Shift)
& (AND)
^ (XOR)
| (OR)         Lowest

Example: 5 | 3 & 2
  = 5 | (3 & 2)   # & has higher precedence
  = 5 | 2
  = 7
```

### Useful Built-in Functions

```python
# Count set bits
n = 42
print(n.bit_count())  # Python 3.10+: 3

# Bit length
print(n.bit_length())  # 6 (number of bits needed)

# Convert to bytes
print(n.to_bytes(4, byteorder='big'))  # b'\x00\x00\x00*'

# From bytes
print(int.from_bytes(b'\x00\x00\x00*', byteorder='big'))  # 42
```

### Working with Binary Strings

```python
def binary_string_operations() -> None:
    """Demonstrate binary string manipulation."""
    
    n = 42
    
    # Convert to binary string
    binary = bin(n)  # '0b101010'
    print(f"Binary: {binary}")
    
    # Remove prefix
    binary_clean = binary[2:]  # '101010'
    print(f"Clean: {binary_clean}")
    
    # Pad to 8 bits
    padded = f"{n:08b}"  # '00101010'
    print(f"Padded: {padded}")
    
    # Count ones
    ones = padded.count('1')
    print(f"Ones: {ones}")
    
    # Reverse
    reversed_binary = padded[::-1]
    print(f"Reversed: {reversed_binary}")
    
    # Back to int
    original = int(padded, 2)
    print(f"Original: {original}")


binary_string_operations()
```

### Bitwise Operations on Lists

```python
def bitwise_on_lists(a: list[int], b: list[int]) -> list[int]:
    """Apply bitwise AND to two lists element-wise."""
    return [x & y for x, y in zip(a, b)]


def count_bits_in_list(nums: list[int]) -> list[int]:
    """Count set bits for each number in list."""
    return [n.bit_count() for n in nums]


# Examples
a = [12, 8, 5]
b = [10, 12, 3]
print(bitwise_on_lists(a, b))  # [8, 8, 1]

nums = [42, 15, 7]
print(count_bits_in_list(nums))  # [3, 4, 3]
```

---

## ASCII Diagrams & Visualizations

### Bit Position Visualization

```
Bit positions (0-indexed from right):

Position:  7  6  5  4  3  2  1  0
Value:   128 64 32 16  8  4  2  1

Number 42 = 00101010

Position:  7  6  5  4  3  2  1  0
Bit:       0  0  1  0  1  0  1  0
Value:          32     8     2
Sum: 32 + 8 + 2 = 42 ✓
```

### AND Operation Visualization

```
  11 (1011)
& 13 (1101)
-----------
  9  (1001)

Bit by bit:
  1 0 1 1
& 1 1 0 1
---------
  1 0 0 1

  1&1=1  0&1=0  1&0=0  1&1=1
```

### XOR Property Visualization

```
XOR Properties:
  a ^ a = 0     (self-canceling)
  a ^ 0 = a     (identity)
  a ^ b = b ^ a (commutative)
  a ^ (b ^ c) = (a ^ b) ^ c  (associative)

Example: Find unique in [2, 3, 4, 2, 3]
  2 ^ 3 ^ 4 ^ 2 ^ 3
= (2 ^ 2) ^ (3 ^ 3) ^ 4
= 0 ^ 0 ^ 4
= 4
```

### Shift Operation Visualization

```
Left Shift: n << k

  n = 5 (00000101)
  k = 2

  Original:  00000101
  Shifted:   00010100
                  ^^
            (2 positions left)

  Result: 20 (00010100)


Right Shift: n >> k

  n = 20 (00010100)
  k = 2

  Original:  00010100
  Shifted:   00000101
              ^^
        (2 positions right)

  Result: 5 (00000101)
```

### Mask Application Visualization

```
Set bit 3 in number 10:

  n = 10 (00001010)
  mask = 1 << 3 = 8 (00001000)

  n | mask = 00001010
           | 00001000
           ---------
             00001010  (bit 3 was already set!)

Try with n = 2 (00000010):
  n | mask = 00000010
           | 00001000
           ---------
             00001010  (bit 3 now set ✓)
```

### Brian Kernighan's Algorithm Visualization

```
Count bits in 13 (1101):

Step 1: n = 1101
        n & (n-1) = 1101 & 1100 = 1100
        count = 1

Step 2: n = 1100
        n & (n-1) = 1100 & 1011 = 1000
        count = 2

Step 3: n = 1000
        n & (n-1) = 1000 & 0111 = 0000
        count = 3

Result: 3 bits set ✓

Each step clears the lowest set bit!
```

---

## Summary

| Operation | Symbol | Key Use |
|-----------|--------|---------|
| AND | `&` | Check/clear bits |
| OR | &#124; | Set bits |
| XOR | `^` | Toggle bits, find unique |
| NOT | `~` | Invert bits |
| Left Shift | `<<` | Multiply by 2^k |
| Right Shift | `>>` | Divide by 2^k |

| Trick | Pattern | Use Case |
|-------|---------|----------|
| Power of 2 | `n & (n-1) == 0` | Check power of 2 |
| Lowest bit | `n & (-n)` | Isolate lowest 1 |
| Count bits | `n &= n-1` | Brian Kernighan's |
| Missing number | XOR all | Find missing |
| Odd check | `n & 1` | Parity check |

---

## Next Steps

Apply these concepts to solve problems in [Problems.md](./Problems.md).

---

*Total estimated time: 1 hour*
