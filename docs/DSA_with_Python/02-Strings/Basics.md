# String Basics

> Understanding strings as immutable sequences of characters, their representation in memory, and fundamental operations.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./String-Manipulation.md)

---

## Table of Contents

1. [What is a String?](#what-is-a-string)
2. [ASCII and Unicode](#ascii-and-unicode)
3. [String as Array of Characters](#string-as-array-of-characters)
4. [Immutability in Python](#immutability-in-python)
5. [Creating Strings](#creating-strings)
6. [String Indexing](#string-indexing)
7. [String Slicing](#string-slicing)
8. [String Traversal](#string-traversal)
9. [String Concatenation](#string-concatenation)
10. [String Methods](#string-methods)
11. [Time Complexity](#time-complexity)
12. [Practice Exercises](#practice-exercises)

---

## What is a String?

A string is an ordered sequence of characters. In Python, every character is a **Unicode code point**, which means Python strings can represent text in virtually any language.

```
String: "Hello"
Index:   0 1 2 3 4

Memory Layout (conceptual):
┌───┬───┬───┬───┬───┐
│ H │ e │ l │ l │ o │
└───┴───┴───┴───┴───┘
  0   1   2   3   4
```

### Key Properties

- **Ordered**: Characters have a defined position
- **Indexable**: Access any character by position
- **Iterable**: Can loop through each character
- **Immutable**: Cannot change after creation (in Python)

---

## ASCII and Unicode

### ASCII (American Standard Code for Information Interchange)

ASCII uses 7 bits (0-127) to represent 128 characters:

```
Character   Decimal   Binary
─────────   ───────   ──────
'A'            65     01000001
'B'            66     01000010
'Z'            90     01011010
'a'            97     01100001
'z'            122    01111010
'0'            48     00110000
'9'            57     00111001
' '            32     00100000
'\n'           10     00001010
```

### ASCII Relationships

```
Uppercase:  'A'=65  'B'=66  ... 'Z'=90
              ↕ offset of 32
Lowercase:  'a'=97  'b'=98  ... 'z'=122

Converting uppercase to lowercase:
  lowercase_char = chr(ord('A') + 32)  → 'a'

Converting lowercase to uppercase:
  uppercase_char = chr(ord('a') - 32)  → 'A'
```

### Unicode

Unicode extends ASCII to over 1.1 million code points:

```python
# Unicode examples
'€'  # Euro sign: U+20AC
'ñ'  # n with tilde: U+00F1
'中' # Chinese character: U+4E2D
'😀' # Emoji: U+1F600

# Each is a single character
len('€')    # 1
len('Hello')  # 5
```

### Working with Unicode in Python

```python
# Get Unicode code point
ord('A')     # 65
ord('€')     # 8364
ord('😀')    # 128512

# Convert code point to character
chr(65)      # 'A'
chr(8364)    # '€'
chr(128512)  # '😀'

# Unicode name (Python 3.13+)
import unicodedata
unicodedata.name('€')  # 'EURO SIGN'
```

---

## String as Array of Characters

In Python, strings behave like arrays of characters but with immutability. Understanding this distinction is critical.

```
String "abc" in memory:

Python (conceptual):
┌─────────────────────────────────────┐
│  Reference Count  │  Hash  │ Length │
├───────────────────┼────────┼────────┤
│  'a'  │  'b'  │  'c'              │
└─────────────────────────────────────┘

Note: Internally, Python may store strings more efficiently,
but logically they are sequences of characters.
```

### Converting Between Strings and Lists

```python
# String → List of characters
s = "hello"
char_list = list(s)  # ['h', 'e', 'l', 'l', 'o']

# List → String
char_list = ['h', 'e', 'l', 'l', 'o']
s = ''.join(char_list)  # "hello"

# String → Tuple of characters
char_tuple = tuple(s)  # ('h', 'e', 'l', 'l', 'o')

# Accessing like an array
s = "hello"
s[0]     # 'h'  (first character)
s[-1]    # 'o'  (last character)
```

### When to Use Lists vs Strings

```
Use STRINGS when:
  ✓ Text is read-only
  ✓ You need string methods (upper, split, etc.)
  ✓ Building with join()

Use LISTS when:
  ✓ You need to modify individual characters
  ✓ Building character by character
  ✓ Using as a stack or queue of chars
```

---

## Immutability in Python

Strings in Python are **immutable** — once created, they cannot be changed. Every "modification" creates a new string.

```
Original string:
s = "Hello"
┌───┬───┬───┬───┬───┐
│ H │ e │ l │ l │ o │
└───┴───┴───┴───┴───┘

s[0] = 'J'  # ❌ TypeError!

Trying to "modify":
s = 'J' + s[1:]  # Creates NEW string

New string:
┌───┬───┬───┬───┬───┐
│ J │ e │ l │ l │ o │
└───┴───┴───┴───┴───┘

Old string still exists in memory (until garbage collected):
┌───┬───┬───┬───┬───┐
│ H │ e │ l │ l │ o │
└───┴───┴───┴───┴───┘
```

### Why Immutability Matters

```python
# Each += creates a new string object
s = ""
for i in range(1000):
    s += str(i)  # O(n²) total! Each iteration copies the entire string

# Better: Use join
parts = [str(i) for i in range(1000)]
s = "".join(parts)  # O(n) total

# Memory example:
s1 = "hello"
s2 = s1  # Both reference the SAME object
s2 = s2 + " world"  # Creates new object, s1 unchanged

print(s1)  # "hello"
print(s2)  # "hello world"
```

### Immutability and Hashing

```python
# Strings can be dictionary keys because they're immutable (hashable)
word_count = {"hello": 5}  # ✅ Works

# Lists cannot be dictionary keys
my_list = [1, 2, 3]
# {my_list: "value"}  # ❌ TypeError: unhashable type: 'list'

# String hashing (conceptual)
hash("hello")  # Deterministic integer
```

---

## Creating Strings

```python
# String literals
s1 = "Hello, World!"
s2 = 'Single quotes work too'
s3 = """Triple quotes
for multiline
strings"""

# Escape sequences
s4 = "Line 1\nLine 2"     # Newline
s5 = "Tab\there"           # Tab
s6 = "Quote: \"Hello\""    # Escaped quote
s7 = "Backslash: \\"       # Escaped backslash
s8 = r"Raw string: \n"     # Raw string (no escape processing)

# Empty string
s9 = ""
len(s9)  # 0

# String from characters
s10 = chr(72) + chr(101) + chr(108) + chr(108) + chr(111)  # "Hello"

# Repetition
s11 = "ha" * 3  # "hahaha"

# String from numbers
s12 = str(42)      # "42"
s13 = str(3.14)    # "3.14"
s14 = str(True)    # "True"

# f-strings (Python 3.13+)
name = "Alice"
age = 30
s15 = f"{name} is {age} years old"  # "Alice is 30 years old"
s16 = f"{10 * 2 = }"                # "10 * 2 = 20" (debug format)
```

---

## String Indexing

```python
s = "Hello"

# Positive indexing (left to right)
s[0]    # 'H'
s[1]    # 'e'
s[4]    # 'o'

# Negative indexing (right to left)
s[-1]   # 'o'
s[-2]   # 'l'
s[-5]   # 'H'

# Index diagram:
#  H   e   l   l   o
#  0   1   2   3   4
# -5  -4  -3  -2  -1

# Out of range
# s[10]  # IndexError: string index out of range

# Safe access pattern
def safe_get(s: str, index: int) -> str | None:
    """Return character at index, or None if out of range."""
    if 0 <= index < len(s):
        return s[index]
    return None

# Using the built-in approach
s = "Hello"
char = s[10] if 10 < len(s) else None  # None
```

---

## String Slicing

Slicing extracts a substring without modifying the original.

```
Syntax: s[start:stop:step]

s = "Hello, World!"
     0123456789...

# Basic slicing
s[0:5]     # "Hello"     (indices 0,1,2,3,4)
s[7:12]    # "World"     (indices 7,8,9,10,11)
s[0:]      # "Hello, World!"  (from start)
s[:5]      # "Hello"     (to index 5)
s[:]       # "Hello, World!"  (full copy)

# Negative slicing
s[-6:-1]   # "World"
s[-6:]     # "World!"

# Step slicing
s[::2]     # "Hlo ol!"   (every 2nd character)
s[1::2]    # "el,Wrd"    (every 2nd, starting at 1)

# Reversing a string
s[::-1]    # "!dlroW ,olleH"

# Slice diagram for s = "Hello, World!"[0:5]:
#  H   e   l   l   o   ,       W   o   r   l   d   !
#  0   1   2   3   4   5   6   7   8   9  10  11  12
#  ├───────────────────────┤
#        s[0:5] = "Hello"
```

### Slicing Internals

```python
# Slicing never raises IndexError (unlike indexing)
s = "Hello"
s[10:20]  # "" (empty string, no error)
s[20:10]  # "" (empty string, no error)

# Negative step
s = "Hello"
s[::-1]   # "olleH" (reversed)
s[4:1:-1] # "lle" (indices 4,3,2)

# Creating a copy
s = "Hello"
s_copy = s[:]  # New string object, same content
```

---

## String Traversal

```python
s = "Hello"

# Method 1: Direct iteration
for char in s:
    print(char)

# Method 2: Index-based iteration
for i in range(len(s)):
    print(f"Index {i}: {s[i]}")

# Method 3: Enumerate (preferred)
for i, char in enumerate(s):
    print(f"Index {i}: {char}")

# Method 4: While loop
i = 0
while i < len(s):
    print(s[i])
    i += 1

# Reversed traversal
for char in reversed(s):
    print(char)

# With enumerate starting from 1
for i, char in enumerate(s, start=1):
    print(f"Position {i}: {char}")
```

---

## String Concatenation

```python
# Simple concatenation
s1 = "Hello"
s2 = " World"
s3 = s1 + s2  # "Hello World"

# Concatenation in a loop (BAD - O(n²))
result = ""
for word in ["Hello", " ", "World"]:
    result += word  # Each += creates a new string!

# Join method (GOOD - O(n))
words = ["Hello", " ", "World"]
result = "".join(words)  # "Hello World"

# Join with separator
result = "-".join(["2024", "01", "15"])  # "2024-01-15"

# Concatenation cost diagram:
#
# Loop with +=:        O(n²) total
# ┌───┐  ┌──────┐  ┌───────────┐  ┌──────────────┐
# │ a │→ │ a b  │→ │ a b c     │→ │ a b c d      │
# └───┘  └──────┘  └───────────┘  └──────────────┘
# copy   copy       copy           copy
# 1      2          3              4              = 10 copies
#
# Join:               O(n) total
# ┌───┬───┬───┬───┐      ┌──────────────┐
# │ a │ b │ c │ d │  →   │ a b c d      │
# └───┴───┴───┴───┘      └──────────────┘
# one allocation          result
```

---

## String Methods

### Case Methods

```python
s = "Hello, World!"

s.upper()       # "HELLO, WORLD!"
s.lower()       # "hello, world!"
s.title()       # "Hello, World!"
s.capitalize()  # "Hello, world!"
s.swapcase()    # "hELLO, wORLD!"
```

### Search Methods

```python
s = "Hello, World!"

s.find("World")      # 7 (index of first occurrence)
s.find("xyz")        # -1 (not found)
s.index("World")     # 7
# s.index("xyz")     # ValueError!
s.count("l")         # 3
s.startswith("Hello") # True
s.endswith("!")       # True

# find vs index
# find() returns -1 on failure
# index() raises ValueError on failure
```

### Strip and Trim

```python
s = "  Hello, World!  "

s.strip()      # "Hello, World!"
s.lstrip()     # "Hello, World!  "
s.rstrip()     # "  Hello, World!"

s = "###Hello###"
s.strip("#")   # "Hello"
```

### Split and Join

```python
s = "Hello, World, Python"

s.split(", ")     # ["Hello", "World", "Python"]
s.split()         # ["Hello,", "World,", "Python"] (whitespace)
s.split("l")      # ["He", "", "o, Wor", "d, Python"]

# Max splits
s.split(", ", 1)  # ["Hello", "World, Python"]

# Splitlines
s = "Line 1\nLine 2\nLine 3"
s.splitlines()    # ["Line 1", "Line 2", "Line 3"]

# Join
" ".join(["Hello", "World"])       # "Hello World"
", ".join(["a", "b", "c"])         # "a, b, c"
"".join(["H", "e", "l", "l", "o"]) # "Hello"
```

### Replace and Encode

```python
s = "Hello, World!"

s.replace("World", "Python")  # "Hello, Python!"
s.replace("l", "L")           # "HeLLo, WorLd!"
s.replace("l", "L", 1)        # "HeLlo, World!" (first occurrence)

# Encoding
s = "Hello"
s.encode("utf-8")    # b'Hello'
s.encode("ascii")    # b'Hello'
s.encode("latin-1")  # b'Hello'

# Decoding
b = b'Hello'
b.decode("utf-8")    # "Hello"
```

### Character Classification

```python
"Hello".isalpha()    # True (all letters)
"123".isdigit()      # True (all digits)
"Hello123".isalnum() # True (all alphanumeric)
"   ".isspace()      # True (all whitespace)
"HELLO".isupper()    # True
"hello".islower()    # True
"Hello".istitle()    # True

# Mixed cases
"Hello123".isalpha()    # False
"Hello".isalnum()       # True
```

### Padding and Formatting

```python
"Hello".center(20)     # "       Hello        "
"Hello".ljust(20)      # "Hello               "
"Hello".rjust(20)      # "               Hello"
"Hello".zfill(20)      # "000000000000000Hello"
"42".zfill(5)          # "00042"

# Formatting
f"{'Hello':>20}"       # "               Hello"
f"{'Hello':<20}"       # "Hello               "
f"{'Hello':^20}"       # "       Hello        "
f"{42:05d}"             # "00042"
f"{3.14159:.2f}"        # "3.14"
```

---

## Time Complexity

```
Operation                    Time      Space
──────────────────────────────────────────────
s[i] (indexing)              O(1)      O(1)
s[a:b] (slicing)             O(k)      O(k)    k = b-a
s1 + s2 (concatenation)      O(n+m)    O(n+m)
"".join(list)                O(n)      O(n)
s.find(sub)                  O(n·m)    O(1)    m = len(sub)
s.split()                    O(n)      O(n)
s.replace(old, new)          O(n·m)    O(n)    m = len(old)
s.count(sub)                 O(n·m)    O(1)
s.strip()                    O(n)      O(n)
s.upper() / s.lower()        O(n)      O(n)
s in s2 (membership)         O(n·m)    O(1)
s.startswith(prefix)         O(k)      O(1)    k = len(prefix)
len(s)                       O(1)      O(1)
```

### Why `+` in a Loop is O(n²)

```python
# Each concatenation copies the ENTIRE accumulated string
result = ""
for i in range(n):
    result += str(i)  # Copies 0, then 01, then 012, ...

# Total copies: 0 + 1 + 2 + ... + (n-1) = n(n-1)/2 = O(n²)
```

### The `.join()` Advantage

```python
# join() pre-allocates the exact memory needed, then copies once
parts = [str(i) for i in range(n)]
result = "".join(parts)  # O(n) total

# ASCII diagram of join():
#
# Step 1: Calculate total length
# ["ab", "cd", "ef"]  →  total = 6
#
# Step 2: Allocate single string of length 6
# ┌───┬───┬───┬───┬───┬───┐
# │   │   │   │   │   │   │
# └───┴───┴───┴───┴───┴───┘
#
# Step 3: Copy characters one by one
# ┌───┬───┬───┬───┬───┬───┐
# │ a │ b │ c │ d │ e │ f │
# └───┴───┴───┴───┴───┴───┘
# Total: O(n) copies
```

---

## Practice Exercises

### Exercise 1: Reverse a String (3 ways)
```python
def reverse_string_v1(s: str) -> str:
    """Using slicing."""
    return s[::-1]

def reverse_string_v2(s: str) -> str:
    """Using a loop."""
    result = ""
    for char in s:
        result = char + result
    return result

def reverse_string_v3(s: str) -> str:
    """Using two pointers (with list conversion)."""
    chars = list(s)
    left, right = 0, len(chars) - 1
    while left < right:
        chars[left], chars[right] = chars[right], chars[left]
        left += 1
        right -= 1
    return "".join(chars)
```

### Exercise 2: Count Characters
```python
def char_count(s: str) -> dict[str, int]:
    """Count frequency of each character."""
    count: dict[str, int] = {}
    for char in s:
        count[char] = count.get(char, 0) + 1
    return count
```

### Exercise 3: Check if Palindrome
```python
def is_palindrome(s: str) -> bool:
    """Check if string reads same forwards and backwards."""
    return s == s[::-1]
```

### Exercise 4: First Unique Character
```python
def first_unique_char(s: str) -> int:
    """Return index of first non-repeating character, or -1."""
    count: dict[str, int] = {}
    for char in s:
        count[char] = count.get(char, 0) + 1
    for i, char in enumerate(s):
        if count[char] == 1:
            return i
    return -1
```

### Exercise 5: String to Integer (atoi)
```python
def my_atoi(s: str) -> int:
    """Implement atoi (ASCII to integer)."""
    s = s.strip()
    if not s:
        return 0

    sign = 1
    if s[0] in ('-', '+'):
        if s[0] == '-':
            sign = -1
        s = s[1:]

    result = 0
    for char in s:
        if not char.isdigit():
            break
        result = result * 10 + int(char)

    result *= sign
    return max(-(2**31), min(2**31 - 1, result))
```

---

## Summary

- Strings are **immutable sequences** of Unicode characters
- **ASCII** maps characters to integers (A=65, a=97, 0=48)
- **Slicing** extracts substrings without modifying the original
- **Immutability** means concatenation in loops is O(n²) — use `.join()` instead
- **String methods** are powerful but create new strings (no in-place modification)
- Always consider **time complexity** when choosing between `+` and `.join()`

---

*Next: [String-Manipulation.md](./String-Manipulation.md) — Anagrams, palindromes, compression, encoding, and word reversal techniques.*
