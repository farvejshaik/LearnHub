# Pattern Matching

> Algorithmic techniques for finding occurrences of a pattern within a text: brute force, KMP, Rabin-Karp, and Z-algorithm.

**Phase:** 2 - Linear Structures | **Time:** 2h

[Back to Index](../README.md) | [Previous](./String-Manipulation.md) | [Next](./Problems.md)

---

## Table of Contents

1. [Problem Definition](#problem-definition)
2. [Brute Force](#brute-force)
3. [KMP Algorithm](#kmp-algorithm)
4. [Rabin-Karp Algorithm](#rabin-karp-algorithm)
5. [Z-Algorithm](#z-algorithm)
6. [Boyer-Moore (Conceptual)](#boyer-moore-conceptual)
7. [Comparison](#comparison)
8. [Practice Exercises](#practice-exercises)

---

## Problem Definition

Given a **text** string `T` of length `n` and a **pattern** string `P` of length `m`, find all occurrences of `P` in `T`.

```
Text:    "ABABDABACDABABCABAB"
Pattern: "ABABCABAB"

Output:  Pattern found at index 10
```

### Constraints

```
Text length:    n
Pattern length: m
Brute force:    O(n·m) worst case
KMP:            O(n + m)
Rabin-Karp:     O(n + m) average, O(n·m) worst case
Z-algorithm:    O(n + m)
```

---

## Brute Force

Check every possible position in the text for a match.

### Implementation

```python
def brute_force_search(text: str, pattern: str) -> list[int]:
    """Find all occurrences of pattern in text using brute force."""
    n, m = len(text), len(pattern)
    if m == 0:
        return []
    if m > n:
        return []

    positions: list[int] = []
    for i in range(n - m + 1):
        match = True
        for j in range(m):
            if text[i + j] != pattern[j]:
                match = False
                break
        if match:
            positions.append(i)
    return positions

# Time: O(n·m) worst case  Space: O(1)
```

### ASCII Diagram: Brute Force

```
Text:    A B A B D A B A C D A B A B C A B A B
Pattern: A B A B C A B A B

Position i=0:
  A B A B D A B A C D A B A B C A B A B
  A B A B C A B A B
  ✓ ✓ ✓ ✗   → mismatch at j=4, move to i=1

Position i=1:
  A B A B D A B A C D A B A B C A B A B
    A B A B C A B A B
    ✗         → mismatch at j=0, move to i=2

Position i=2:
  A B A B D A B A C D A B A B C A B A B
      A B A B C A B A B
      ✗       → mismatch at j=0, move to i=3

... (continues until i=10)

Position i=10:
  A B A B D A B A C D A B A B C A B A B
                    A B A B C A B A B
                    ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓  → MATCH at index 10!
```

### Worst Case Example

```
Text:    "AAAAA...AAA"  (n times)
Pattern: "AAAAB"

i=0:  AAAAABAAAAB... → compare 5 chars, fail at j=4
i=1:  AAAAABAAAAB... → compare 5 chars, fail at j=4
...
Total comparisons: O(n·m)
```

---

## KMP Algorithm

**Knuth-Morris-Pratt** avoids redundant comparisons by using information from previous matches.

### Key Idea: Failure Function

The failure function (also called the `lps` — longest proper prefix which is also suffix) tells us where to resume matching after a mismatch.

```
Pattern: A B A B C A B A B
Index:   0 1 2 3 4 5 6 7 8

lps[i] = length of longest proper prefix of P[0..i]
          that is also a suffix of P[0..i]

lps = [0, 0, 1, 2, 0, 1, 2, 3, 4]
```

### Building the LPS Array

```python
def build_lps(pattern: str) -> list[int]:
    """Build the longest proper prefix which is also suffix array."""
    m = len(pattern)
    lps = [0] * m
    length = 0  # length of previous longest prefix suffix
    i = 1

    while i < m:
        if pattern[i] == pattern[length]:
            length += 1
            lps[i] = length
            i += 1
        else:
            if length != 0:
                length = lps[length - 1]
            else:
                lps[i] = 0
                i += 1
    return lps

# Time: O(m)  Space: O(m)
```

### LPS Construction Diagram

```
Pattern: A B A B C A B A B

Step 1: i=1, pattern[1]='B' vs pattern[0]='A'
  A B A B C A B A B
  0 1
  ≠ → lps[1] = 0, i = 2

Step 2: i=2, pattern[2]='A' vs pattern[0]='A'
  A B A B C A B A B
  0 1 2
  = → lps[2] = 1, i = 3

Step 3: i=3, pattern[3]='B' vs pattern[1]='B'
  A B A B C A B A B
  0 1 2 3
  = → lps[3] = 2, i = 4

Step 4: i=4, pattern[4]='C' vs pattern[2]='A'
  A B A B C A B A B
  0 1 2 3 4
  ≠ → length = lps[1] = 0, pattern[4]='C' vs pattern[0]='A'
  ≠ → lps[4] = 0, i = 5

Step 5: i=5, pattern[5]='A' vs pattern[0]='A'
  A B A B C A B A B
  0 1 2 3 4 5
  = → lps[5] = 1, i = 6

Step 6: i=6, pattern[6]='B' vs pattern[1]='B'
  A B A B C A B A B
  0 1 2 3 4 5 6
  = → lps[6] = 2, i = 7

Step 7: i=7, pattern[7]='A' vs pattern[2]='A'
  A B A B C A B A B
  0 1 2 3 4 5 6 7
  = → lps[7] = 3, i = 8

Step 8: i=8, pattern[8]='B' vs pattern[3]='B'
  A B A B C A B A B
  0 1 2 3 4 5 6 7 8
  = → lps[8] = 4, i = 9 (done)

Final LPS: [0, 0, 1, 2, 0, 1, 2, 3, 4]
```

### KMP Search

```python
def kmp_search(text: str, pattern: str) -> list[int]:
    """Find all occurrences of pattern in text using KMP."""
    n, m = len(text), len(pattern)
    if m == 0:
        return []
    if m > n:
        return []

    lps = build_lps(pattern)
    positions: list[int] = []
    i = 0  # text index
    j = 0  # pattern index

    while i < n:
        if text[i] == pattern[j]:
            i += 1
            j += 1
            if j == m:
                positions.append(i - j)
                j = lps[j - 1]
        else:
            if j != 0:
                j = lps[j - 1]  # Skip using lps
            else:
                i += 1

    return positions

# Time: O(n + m)  Space: O(m)
```

### KMP Search Visualization

```
Text:    A B A B D A B A C D A B A B C A B A B
Pattern: A B A B C A B A B
LPS:     [0 0 1 2 0 1 2 3 4]

Step 1: i=0, j=0
  A B A B D A B A C D A B A B C A B A B
  A B A B C A B A B
  ✓ ✓ ✓ ✓ ✗  (mismatch at j=4)
  j = lps[3] = 2 → skip to j=2

Step 2: i=4, j=2
  A B A B D A B A C D A B A B C A B A B
          A B A B C A B A B
          ✗  (mismatch at j=2)
  j = lps[1] = 0 → skip to j=0

Step 3: i=4, j=0
  A B A B D A B A C D A B A B C A B A B
          A B A B C A B A B
          ✗  (mismatch)
  j=0, so i = 5

Step 4: i=5, j=0
  A B A B D A B A C D A B A B C A B A B
            A B A B C A B A B
            ✓ ✓ ✓ ✗  (mismatch at j=3)
  j = lps[2] = 1 → skip to j=1

... (continues)

Match found at i=10!
```

### Why KMP is O(n+m)

```
Key insight: i never decreases, j only increases up to m

Each iteration:
  - Either i increases (at most n times)
  - Or j increases via lps (at most m times total)
  - Or j decreases via lps (at most m times total)

Total: O(n + m)
```

---

## Rabin-Karp Algorithm

Uses **rolling hash** to compare pattern with substrings efficiently.

### Hash Function

```
For string S of length m:
  hash(S) = S[0]·d^(m-1) + S[1]·d^(m-2) + ... + S[m-1]·d^0  (mod q)

Where:
  d = base (number of characters in alphabet)
  q = prime modulus
```

### Rolling Hash

```
To compute hash of next window from current window:

Old:  s[i]   s[i+1]  ...  s[i+m-1]
New:          s[i+1]  ...  s[i+m-1]  s[i+m]

hash_new = (hash_old - s[i]·d^(m-1)) · d + s[i+m]  (mod q)

Remove the leading term, shift left, add the new term.
```

### Implementation

```python
def rabin_karp_search(text: str, pattern: str) -> list[int]:
    """Find all occurrences using Rabin-Karp with rolling hash."""
    n, m = len(text), len(pattern)
    if m == 0:
        return []
    if m > n:
        return []

    d = 256  # base (ASCII size)
    q = 101  # prime modulus

    # Precompute d^(m-1) % q
    h = pow(d, m - 1, q)

    # Compute initial hashes
    p_hash = 0  # pattern hash
    t_hash = 0  # text window hash

    for i in range(m):
        p_hash = (d * p_hash + ord(pattern[i])) % q
        t_hash = (d * t_hash + ord(text[i])) % q

    positions: list[int] = []

    # Slide pattern over text
    for i in range(n - m + 1):
        if p_hash == t_hash:
            # Hash match — verify character by character
            if text[i:i + m] == pattern:
                positions.append(i)

        # Compute rolling hash for next window
        if i < n - m:
            t_hash = (d * (t_hash - ord(text[i]) * h) + ord(text[i + m])) % q
            if t_hash < 0:
                t_hash += q

    return positions

# Time: O(n + m) average, O(n·m) worst case  Space: O(1)
```

### Rolling Hash Diagram

```
Text:    "ABABDABAC"
Pattern: "ABA"
Base:    256, Mod: 101

Initial hash for "ABA":
  h = (256²·65 + 256·66 + 65) % 101
    = (42464000 + 16640 + 65) % 101
    = 42480705 % 101
    = 53 (let's say)

Window "ABA" (i=0): hash = 53  → compare with pattern → match ✓
Rolling hash to "BAB":
  Remove 'A': 53 - 65·256² (mod 101)
  Shift left: result · 256
  Add 'B':    result + 66

Window "BAB" (i=1): hash = ?  → compare → no match
Rolling hash to "ABD":
  ...

Continue until end...
```

### Spurious Hit Example

```
Text:    "ABCABC"
Pattern: "ABC"
Hash of "ABC" = H

i=0: "ABC" → hash = H → verify: "ABC" == "ABC" ✓  (true match)
i=1: "BCA" → hash ≠ H → skip
i=2: "CAB" → hash ≠ H → skip
i=3: "ABC" → hash = H → verify: "ABC" == "ABC" ✓  (true match)

Spurious hits: hash collisions where hash matches but strings differ
  → always verify with character comparison
```

---

## Z-Algorithm

For each position `i` in the string, `Z[i]` = length of the longest substring starting at `i` that is also a prefix.

### Z-Array Definition

```
String: A B A B C A B A B
Index:  0 1 2 3 4 5 6 7 8

Z[0] = 0 (by definition)
Z[1] = 0 → "BABCABAB" is not a prefix
Z[2] = 3 → "ABA" matches prefix "ABA"
Z[3] = 0 → "BCABAB" is not a prefix
Z[4] = 0 → "CABAB" is not a prefix
Z[5] = 1 → "A" matches prefix "A"
Z[6] = 2 → "AB" matches prefix "AB"
Z[7] = 3 → "ABA" matches prefix "ABA"
Z[8] = 0 → "B" is not a prefix

Z = [0, 0, 3, 0, 0, 1, 2, 3, 0]
```

### Implementation

```python
def build_z_array(s: str) -> list[int]:
    """Build Z-array for string s."""
    n = len(s)
    z = [0] * n
    l, r = 0, 0  # Z-box [l, r]

    for i in range(1, n):
        if i <= r:
            z[i] = min(r - i + 1, z[i - l])

        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1

        if i + z[i] - 1 > r:
            l, r = i, i + z[i] - 1

    return z

# Time: O(n)  Space: O(n)
```

### Z-Array Construction Diagram

```
String: A B A B C A B A B
Index:  0 1 2 3 4 5 6 7 8

Initialize: z[0] = 0, l = 0, r = 0

i=1: i > r → compute naively
  "BABCABAB" vs "ABABCABAB"
  s[1]='B' ≠ s[0]='A' → z[1] = 0
  l, r unchanged: (0, 0)

i=2: i > r → compute naively
  "ABABCABAB" vs "ABABCABAB"
  s[2]='A'=s[0]='A', s[3]='B'=s[1]='B', s[4]='C'=s[2]='A'? No
  z[2] = 2? Wait, let me recalculate...
  s[2]='A' = s[0]='A' ✓ → z[2]++
  s[3]='B' = s[1]='B' ✓ → z[2]++
  s[4]='C' ≠ s[2]='A' ✗ → stop
  z[2] = 2
  l=2, r=3

i=3: i ≤ r (3 ≤ 3) → z[3] = min(r-i+1, z[i-l]) = min(1, z[1]) = min(1, 0) = 0
  No extension since z[3]=0 and i+z[3]=3 ≤ r

i=4: i > r (4 > 3) → compute naively
  s[4]='C' ≠ s[0]='A' → z[4] = 0
  l, r unchanged: (2, 3)

i=5: i > r → compute naively
  s[5]='A' = s[0]='A' ✓ → z[5]++
  s[6]='B' = s[1]='B' ✓ → z[5]++
  s[7]='A' = s[2]='A' ✓ → z[5]++
  s[8]='B' = s[3]='B' ✓ → z[5]++
  z[5] = 4
  l=5, r=8

i=6: i ≤ r → z[6] = min(r-i+1, z[i-l]) = min(3, z[1]) = min(3, 0) = 0
  Extend: s[6]='B' ≠ s[0]='A' → no extension
  z[6] = 0

i=7: i ≤ r → z[7] = min(r-i+1, z[i-l]) = min(2, z[2]) = min(2, 2) = 2
  Extend: s[9] out of bounds → stop
  z[7] = 2

i=8: i ≤ r → z[8] = min(r-i+1, z[i-l]) = min(1, z[3]) = min(1, 0) = 0
  Extend: s[8]='B' ≠ s[0]='A' → no extension
  z[8] = 0

Final Z = [0, 0, 2, 0, 0, 4, 0, 2, 0]
```

### Z-Algorithm for Pattern Matching

```python
def z_search(text: str, pattern: str) -> list[int]:
    """Find pattern in text using Z-algorithm."""
    combined = pattern + "$" + text
    z = build_z_array(combined)
    m = len(pattern)
    positions: list[int] = []

    for i in range(m + 1, len(combined)):
        if z[i] >= m:
            positions.append(i - m - 1)

    return positions

# Time: O(n + m)  Space: O(n + m)
```

### Z-Search Diagram

```
Pattern: "ABA"
Text:    "ABABDABAC"

Combined: "ABA$ABABDABAC"
Index:     0123456789...

Z-array:   [0,0,2,0,0,4,0,2,0,0,0,0,0]
                          ↑
                     i=7, z[7]=4 ≥ 3=m
                     → match at position 7 - 3 - 1 = 3? No...
                     Actually: i - m - 1 = 7 - 3 - 1 = 3

Wait, let me recalculate:
  combined = "ABA$ABABDABAC"
  positions in combined where z[i] ≥ 3:
    i=7: z[7] = 2? Let me recalculate the Z-array...

Actually for the combined string:
  "ABA$ABABDABAC"
   0 1 2 3 4 5 6 7 8 9 10 11 12

  Z[4] = 3 → "ABA" matches prefix → match at 4-3-1 = 0
  Z[7] = 3 → "ABA" matches prefix → match at 7-3-1 = 3
  Z[10] = 3 → "ABA" matches prefix → match at 10-3-1 = 6

Matches at positions: 0, 3, 6
```

---

## Boyer-Moore (Conceptual)

Boyer-Moore skips sections of the text, making it very fast in practice.

### Two Main Heuristics

```
1. Bad Character Rule:
   When a mismatch occurs at text[i] with pattern[j]:
   → Align pattern so pattern[k] = text[i] where k is the
     rightmost occurrence of text[i] in pattern

2. Good Suffix Rule:
   When a mismatch occurs after matching some suffix:
   → Align pattern with the next occurrence of that suffix
     in the pattern
```

### Bad Character Example

```
Text:    "THIS IS A TEST TEXT"
Pattern: "TEST"

  T H I S   I S   A   T E S T   T E X T
  T E S T
  ✓ ✗         → mismatch: text[1]='H', pattern[1]='E'
  
  'H' not in pattern → shift pattern past this position

  T H I S   I S   A   T E S T   T E X T
          T E S T
          ✗           → mismatch: text[5]='I', pattern[0]='T'
  
  'I' not in pattern → shift past

  T H I S   I S   A   T E S T   T E X T
                  T E S T
                  ✓ ✓ ✓ ✓  → MATCH at index 10!
```

---

## Comparison

```
Algorithm      Time (Avg)   Time (Worst)   Space   Preprocessing
──────────────────────────────────────────────────────────────────
Brute Force    O(n·m)       O(n·m)         O(1)    None
KMP            O(n+m)       O(n+m)         O(m)    LPS array
Rabin-Karp     O(n+m)       O(n·m)         O(1)    Hash values
Z-Algorithm    O(n+m)       O(n+m)         O(n+m)  Z-array
Boyer-Moore    O(n/m)       O(n·m)         O(k)    Bad char + suffix
```

### When to Use What

```
Brute Force:
  ✓ Short strings
  ✓ Simple implementation needed
  ✗ Large inputs

KMP:
  ✓ Single pattern search
  ✓ Guaranteed O(n+m)
  ✗ Complex implementation

Rabin-Karp:
  ✓ Multiple pattern search
  ✓ Simple implementation
  ✗ Spurious hits possible

Z-Algorithm:
  ✓ Single pattern search
  ✓ Simple implementation
  ✓ String matching problems

Boyer-Moore:
  ✓ Large alphabets
  ✓ Practical performance
  ✗ Complex implementation
```

---

## Practice Exercises

### Exercise 1: Find First Occurrence
```python
def str_str(haystack: str, needle: str) -> int:
    """Return index of first occurrence of needle in haystack, or -1."""
    if not needle:
        return 0
    n, m = len(haystack), len(needle)
    for i in range(n - m + 1):
        if haystack[i:i + m] == needle:
            return i
    return -1
```

### Exercise 2: Count Occurrences
```python
def count_occurrences(text: str, pattern: str) -> int:
    """Count non-overlapping occurrences of pattern in text."""
    count = 0
    start = 0
    while True:
        index = text.find(pattern, start)
        if index == -1:
            break
        count += 1
        start = index + len(pattern)
    return count
```

### Exercise 3: All Occurrences (KMP)
```python
def find_all_occurrences(text: str, pattern: str) -> list[int]:
    """Find all starting indices where pattern occurs in text."""
    return kmp_search(text, pattern)
```

### Exercise 4: Longest Prefix Suffix
```python
def longest_prefix_suffix(s: str) -> int:
    """Find longest prefix which is also a suffix."""
    lps = build_lps(s)
    return lps[-1] if lps else 0
```

### Exercise 5: Repeated String Match
```python
def repeated_string_match(a: str, b: str) -> int:
    """Find minimum number of times a must be repeated so b is a substring."""
    count = 1
    result = a
    while len(result) < len(b):
        result += a
        count += 1
    if b in result:
        return count
    if b in result + a:
        return count + 1
    return -1
```

---

## Summary

| Algorithm | Best For | Key Insight |
|-----------|----------|-------------|
| Brute Force | Short strings | Simple, check all positions |
| KMP | Guaranteed linear | Skip using LPS array |
| Rabin-Karp | Multiple patterns | Rolling hash comparison |
| Z-Algorithm | String matching | Longest common prefix |
| Boyer-Moore | Large alphabets | Skip characters from right |

---

*Next: [Problems.md](./Problems.md) — 9 practice problems with brute force and optimal solutions.*
