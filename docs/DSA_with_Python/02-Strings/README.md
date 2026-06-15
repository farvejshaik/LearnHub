# 02 - Strings

> Strings are the most fundamental data structure in programming. In Python, strings are immutable sequences of Unicode characters, making them both powerful and efficient for a wide range of operations.

**Phase:** 2 - Linear Structures | **Time:** 6h total

[Back to Index](../README.md) | [Previous: Arrays](../01-Arrays/README.md) | [Next: Recursion](../03-Recursion/README.md)

---

## Overview

This module covers string fundamentals, manipulation techniques, pattern matching algorithms, and practice problems. Python treats strings as sequences of characters with rich built-in methods, but understanding the underlying mechanics is crucial for solving complex DSA problems efficiently.

### Why Strings Matter

- **Every input** in competitive programming and interviews comes as a string
- **Pattern matching** is the backbone of search engines, text editors, and bioinformatics
- **String manipulation** tests your understanding of time complexity and memory
- **Immutable strings** in Python require careful thinking about concatenation costs

---

## Files in This Module

| # | File | Description | Time |
|---|------|-------------|------|
| 1 | [Basics.md](./Basics.md) | String fundamentals, ASCII, Unicode, slicing, operations | 1.5h |
| 2 | [String-Manipulation.md](./String-Manipulation.md) | Anagrams, palindromes, compression, encoding, word reversal | 1.5h |
| 3 | [Pattern-Matching.md](./Pattern-Matching.md) | Brute force, KMP, Rabin-Karp, Z-algorithm | 2h |
| 4 | [Problems.md](./Problems.md) | 9 curated problems (Easy, Medium, Hard) with solutions | 1h |

---

## Prerequisites

Before starting this module, ensure you are comfortable with:

- **01-Arrays**: Array indexing, slicing, traversal, two-pointer technique
- **Python basics**: Lists, loops, functions, `in` operator
- **Time complexity**: Big-O notation for nested loops and string operations

### Key Python Concepts for Strings

```python
# Strings are immutable
s = "hello"
# s[0] = 'H'  # TypeError!

# Concatenation creates a new string (O(n) cost)
s = s + " world"

# Join is preferred over concatenation in loops
words = ["Hello", "World"]
result = " ".join(words)  # O(n) total
```

---

## String Complexity Cheat Sheet

| Operation | Time | Space | Notes |
|-----------|------|-------|-------|
| Access `s[i]` | O(1) | O(1) | Arrays of chars |
| Slicing `s[a:b]` | O(k) | O(k) | k = slice length |
| Concatenation `s1 + s2` | O(n+m) | O(n+m) | Creates new string |
| `join()` | O(n) | O(n) | Preferred over `+` in loops |
| `in` membership | O(n) | O(1) | Linear scan |
| `find()` / `index()` | O(n) | O(1) | Linear search |
| `split()` | O(n) | O(n) | By whitespace or delimiter |
| `replace()` | O(n) | O(n) | Creates new string |
| `upper()` / `lower()` | O(n) | O(n) | Creates new string |
| `startswith()` / `endswith()` | O(k) | O(1) | k = prefix/suffix length |

---

## How to Use This Module

1. **Start with Basics.md** — Understand Python's string model before writing algorithms
2. **Work through String-Manipulation.md** — Learn the core techniques used in interview problems
3. **Study Pattern-Matching.md** — Master KMP, Rabin-Karp, and Z-algorithm
4. **Solve Problems.md** — Attempt each problem yourself before looking at the solution

### Study Tips

- **Trace every algorithm by hand** with a small example before coding
- **Count operations** — Python string immutability means `+=` in a loop is O(n²)
- **Practice dry runs** — Draw the recursion tree or pointer movements on paper
- **Time yourself** — Easy problems should take 5-10 min, Medium 15-20 min, Hard 25-30 min

---

## Common Pitfalls

```python
# BAD: O(n²) concatenation in a loop
result = ""
for char in s:
    result += char  # Each += creates a new string!

# GOOD: O(n) using join
result = "".join(list_of_chars)

# BAD: Modifying a string (impossible!)
s[0] = 'H'  # TypeError

# GOOD: Create a new string
s = 'H' + s[1:]
```

---

## ASCII Quick Reference

| Range | Characters |
|-------|-----------|
| 65-90 | Uppercase A-Z |
| 97-122 | Lowercase a-z |
| 48-57 | Digits 0-9 |
| 32 | Space |
| 97-122 | Lowercase a-z |

```python
# Useful ASCII conversions
ord('A')  # 65
chr(65)   # 'A'
ord('a')  # 97
chr(97)   # 'a'
```

---

## Module Goals

By the end of this module, you will be able to:

- [ ] Explain Python's string immutability and its performance implications
- [ ] Convert between strings, lists, and character arrays efficiently
- [ ] Implement anagram and palindrome checks from scratch
- [ ] Perform string compression and encoding/decoding operations
- [ ] Explain and implement the KMP pattern matching algorithm
- [ ] Explain and implement the Rabin-Karp rolling hash algorithm
- [ ] Solve 9 string problems across difficulty levels

---

*Estimated completion time: 6 hours. Each file is self-contained — you can work through them in any order, but following the sequence is recommended for building understanding incrementally.*
