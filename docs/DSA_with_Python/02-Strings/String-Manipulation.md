# String Manipulation

> Core string techniques: anagram checks, palindrome validation, rotation detection, compression, encoding, and word reversal.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./Basics.md) | [Next](./Pattern-Matching.md)

---

## Table of Contents

1. [Anagram Check](#anagram-check)
2. [Palindrome Check](#palindrome-check)
3. [String Rotation](#string-rotation)
4. [String Compression](#string-compression)
5. [Encoding and Decoding](#encoding-and-decoding)
6. [Reversing Words](#reversing-words)
7. [Remove Duplicates](#remove-duplicates)
8. [Longest Common Substring](#longest-common-substring)
9. [String Transforms](#string-transforms)
10. [Practice Exercises](#practice-exercises)

---

## Anagram Check

Two strings are anagrams if they contain the same characters with the same frequencies.

```
"listen" and "silent"  →  anagram ✅
"hello"  and "world"   →  not anagram ❌
```

### Approach 1: Sorting

```python
def is_anagram_sort(s1: str, s2: str) -> bool:
    """Check if two strings are anagrams using sorting."""
    if len(s1) != len(s2):
        return False
    return sorted(s1) == sorted(s2)

# Time: O(n log n)  Space: O(n)
```

### Approach 2: Character Count

```python
def is_anagram_count(s1: str, s2: str) -> bool:
    """Check if two strings are anagrams using character counting."""
    if len(s1) != len(s2):
        return False

    count: dict[str, int] = {}
    for char in s1:
        count[char] = count.get(char, 0) + 1
    for char in s2:
        count[char] = count.get(char, 0) - 1
        if count[char] < 0:
            return False
    return True

# Time: O(n)  Space: O(k) where k = unique characters
```

### Approach 3: Fixed-Size Array (ASCII only)

```python
def is_anagram_ascii(s1: str, s2: str) -> bool:
    """Optimized for ASCII-only strings."""
    if len(s1) != len(s2):
        return False

    freq = [0] * 128  # ASCII table
    for char in s1:
        freq[ord(char)] += 1
    for char in s2:
        freq[ord(char)] -= 1
        if freq[ord(char)] < 0:
            return False
    return True

# Time: O(n)  Space: O(1) — fixed 128-element array
```

### Anagram Visualization

```
s1 = "listen"    s2 = "silent"

Character count approach:
Pass 1 (count s1):
  l: +1    s: +1    t: +1
  i: +1    e: +1    n: +1

Pass 2 (subtract s2):
  s: -1 → 0  ✓
  i: -1 → 0  ✓
  l: -1 → 0  ✓
  e: -1 → 0  ✓
  n: -1 → 0  ✓
  t: -1 → 0  ✓

All counts = 0 → ANAGRAM ✅
```

---

## Palindrome Check

A palindrome reads the same forwards and backwards.

```
"racecar"  →  palindrome ✅
"hello"    →  not palindrome ❌
```

### Approach 1: Two Pointers

```python
def is_palindrome(s: str) -> bool:
    """Check if string is a palindrome using two pointers."""
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True

# Time: O(n)  Space: O(1)
```

### Approach 2: Ignoring Non-Alphanumeric

```python
def is_palindrome_clean(s: str) -> bool:
    """Check palindrome ignoring non-alphanumeric characters."""
    cleaned = ''.join(c.lower() for c in s if c.isalnum())
    return cleaned == cleaned[::-1]

# Time: O(n)  Space: O(n)
```

### Approach 3: Recursive

```python
def is_palindrome_recursive(s: str, left: int = 0, right: int | None = None) -> bool:
    """Check palindrome using recursion."""
    if right is None:
        right = len(s) - 1
    if left >= right:
        return True
    if s[left] != s[right]:
        return False
    return is_palindrome_recursive(s, left + 1, right - 1)

# Time: O(n)  Space: O(n) — recursion stack
```

### Palindrome Diagram

```
s = "racecar"

Two pointers:
  r   a   c   e   c   a   r
  ↑                       ↑
  L                       R

  Step 1: s[L]='r' == s[R]='r' ✓  → move both inward
  Step 2: s[L]='a' == s[R]='a' ✓  → move both inward
  Step 3: s[L]='c' == s[R]='c' ✓  → move both inward
  Step 4: L == R → STOP

  Result: PALINDROME ✅
```

### Longest Palindromic Substring

```python
def longest_palindrome(s: str) -> str:
    """Find the longest palindromic substring using expand around center."""
    if not s:
        return ""

    def expand_around_center(left: int, right: int) -> str:
        while left >= 0 and right < len(s) and s[left] == s[right]:
            left -= 1
            right += 1
        return s[left + 1:right]

    best = s[0]
    for i in range(len(s)):
        odd = expand_around_center(i, i)
        even = expand_around_center(i, i + 1)
        if len(odd) > len(best):
            best = odd
        if len(even) > len(best):
            best = even
    return best

# Time: O(n²)  Space: O(1)
```

---

## String Rotation

Check if one string is a rotation of another.

```
"waterbottle" is rotation of "erbottlewat"  →  True ✅
"hello" is rotation of "llohe"              →  True ✅
```

### The Concatenation Trick

```python
def is_rotation(s1: str, s2: str) -> bool:
    """Check if s2 is a rotation of s1."""
    if len(s1) != len(s2):
        return False
    return s2 in (s1 + s1)

# If s2 is a rotation of s1, it will always be a substring of s1+s1
```

### Why This Works

```
s1 = "hello"
s2 = "llohe"

s1 + s1 = "hellohello"
             ↑ ↑ ↑
             l l o   ← s2 = "llohe" is found here!

Visualization:
  h e l l o h e l l o
        └───┬───┘
          l l o h e  = s2 ✅
```

### Manual Rotation Check

```python
def is_rotation_manual(s1: str, s2: str) -> bool:
    """Check rotation without using 'in' operator."""
    if len(s1) != len(s2):
        return False
    n = len(s1)
    for i in range(n):
        if s2 == s1[i:] + s1[:i]:
            return True
    return False

# Time: O(n²)  Space: O(n)
```

---

## String Compression

Compress a string by replacing consecutive repeated characters with the character followed by the count.

```
"aabcccccaaa" → "a2b1c5a3"
"abcd"        → "abcd" (compressed is longer, return original)
```

### Basic Implementation

```python
def compress(s: str) -> str:
    """Compress string using character counts."""
    if not s:
        return s

    parts: list[str] = []
    count = 1

    for i in range(1, len(s)):
        if s[i] == s[i - 1]:
            count += 1
        else:
            parts.append(s[i - 1] + str(count))
            count = 1
    parts.append(s[-1] + str(count))

    result = "".join(parts)
    return result if len(result) < len(s) else s

# Time: O(n)  Space: O(n)
```

### Compression Diagram

```
Input: "aabcccccaaa"

Step-by-step:
  a a b c c c c c a a a
  ↑
  count=1

  a a b c c c c c a a a
    ↑
    a matches → count=2

  a a b c c c c c a a a
      ↑
      b doesn't match → add "a2", count=1

  a a b c c c c c a a a
          ↑ ↑ ↑ ↑ ↑
          c matches → count=5

  a a b c c c c c a a a
                      ↑ ↑ ↑
                      a doesn't match → add "c5"
                      count=3 (for a's)

  End → add "a3"

Result: "a2b1c5a3"  (11 → 8 bytes, compressed ✅)
```

### Advanced Compression (Run-Length Encoding)

```python
def rle_encode(s: str) -> str:
    """Run-length encoding with no count for single characters."""
    if not s:
        return s

    parts: list[str] = []
    i = 0
    while i < len(s):
        char = s[i]
        count = 1
        while i + count < len(s) and s[i + count] == char:
            count += 1
        if count == 1:
            parts.append(char)
        else:
            parts.append(char + str(count))
        i += count

    return "".join(parts)

def rle_decode(s: str) -> str:
    """Decode run-length encoded string."""
    result: list[str] = []
    i = 0
    while i < len(s):
        char = s[i]
        i += 1
        num_str = ""
        while i < len(s) and s[i].isdigit():
            num_str += s[i]
            i += 1
        count = int(num_str) if num_str else 1
        result.append(char * count)
    return "".join(result)

# Examples
rle_encode("aaabbcccc")  # "a3b2c4"
rle_decode("a3b2c4")     # "aaabbcccc"
```

---

## Encoding and Decoding

### Run-Length Encoding (RLE)

```python
def encode_rle(s: str) -> str:
    """Encode string using run-length encoding."""
    if not s:
        return ""
    encoded: list[str] = []
    count = 1
    for i in range(1, len(s)):
        if s[i] == s[i - 1]:
            count += 1
        else:
            encoded.append(f"{s[i-1]}{count}")
            count = 1
    encoded.append(f"{s[-1]}{count}")
    return "".join(encoded)
```

### Base64 Encoding

```python
import base64

def encode_base64(s: str) -> str:
    """Encode string to Base64."""
    return base64.b64encode(s.encode()).decode()

def decode_base64(encoded: str) -> str:
    """Decode Base64 string."""
    return base64.b64decode(encoded.encode()).decode()

# Examples
encode_base64("Hello")    # "SGVsbG8="
decode_base64("SGVsbG8=") # "Hello"
```

### Caesar Cipher

```python
def caesar_encrypt(s: str, shift: int) -> str:
    """Encrypt string using Caesar cipher."""
    result: list[str] = []
    for char in s:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            shifted = (ord(char) - base + shift) % 26
            result.append(chr(base + shifted))
        else:
            result.append(char)
    return "".join(result)

def caesar_decrypt(s: str, shift: int) -> str:
    """Decrypt Caesar cipher."""
    return caesar_encrypt(s, -shift)

# Examples
caesar_encrypt("Hello, World!", 3)  # "Khoor, Zruog!"
caesar_decrypt("Khoor, Zruog!", 3)  # "Hello, World!"
```

### ROT13

```python
def rot13(s: str) -> str:
    """Apply ROT13 cipher (shift by 13)."""
    return caesar_encrypt(s, 13)

# ROT13 is its own inverse
rot13(rot13("Hello"))  # "Hello"
```

---

## Reversing Words

Reverse the order of words in a string while keeping characters in each word intact.

```
"the sky is blue" → "blue is sky the"
"hello world"     → "world hello"
```

### Approach 1: Using Split

```python
def reverse_words(s: str) -> str:
    """Reverse word order using split and join."""
    words = s.split()
    return " ".join(reversed(words))

# Time: O(n)  Space: O(n)
```

### Approach 2: In-Place (with List)

```python
def reverse_words_inplace(s: str) -> str:
    """Reverse words by reversing the entire string then each word."""
    chars = list(s)
    n = len(chars)

    # Step 1: Reverse entire string
    chars.reverse()

    # Step 2: Reverse each word
    start = 0
    for i in range(n + 1):
        if i == n or chars[i] == ' ':
            # Reverse word from start to i-1
            left, right = start, i - 1
            while left < right:
                chars[left], chars[right] = chars[right], chars[left]
                left += 1
                right -= 1
            start = i + 1

    return "".join(chars)

# Time: O(n)  Space: O(n) for the list
```

### Reverse Words Diagram

```
Input: "the sky is blue"

Step 1: Reverse entire string
  "the sky is blue"
       ↓
  "eulb si ykS ehT"

Step 2: Reverse each word
  "eulb si ykS ehT"
       ↓
  "blue is sky the"
```

### Multiple Reversals

```python
def rotate_string(s: str, k: int) -> str:
    """Rotate string by k positions to the left."""
    if not s:
        return s
    k = k % len(s)
    return s[k:] + s[:k]

# "hello" rotated by 2 → "llohe"
```

---

## Remove Duplicates

### Keep First Occurrence

```python
def remove_duplicates(s: str) -> str:
    """Remove duplicate characters, keeping first occurrence."""
    seen: set[str] = set()
    result: list[str] = []
    for char in s:
        if char not in seen:
            seen.add(char)
            result.append(char)
    return "".join(result)

# Time: O(n)  Space: O(k) where k = unique chars
# "hello" → "helo"
```

### Remove Adjacent Duplicates

```python
def remove_adjacent_duplicates(s: str) -> str:
    """Remove adjacent duplicate characters."""
    stack: list[str] = []
    for char in s:
        if stack and stack[-1] == char:
            stack.pop()
        else:
            stack.append(char)
    return "".join(stack)

# "abbaca" → "ca" (remove 'bb' then 'aa')
```

### Remove All Duplicates

```python
def remove_all_duplicates(s: str) -> str:
    """Remove ALL occurrences of duplicated characters."""
    from collections import Counter
    count = Counter(s)
    return "".join(c for c in s if count[c] == 1)

# "aabcc" → "b"
```

---

## Longest Common Substring

Find the longest substring common to two strings.

```python
def longest_common_substring(s1: str, s2: str) -> str:
    """Find longest common substring using DP."""
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    max_len = 0
    end_pos = 0

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i - 1] == s2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
                if dp[i][j] > max_len:
                    max_len = dp[i][j]
                    end_pos = i
            else:
                dp[i][j] = 0

    return s1[end_pos - max_len:end_pos]

# Time: O(m·n)  Space: O(m·n)
```

### DP Table Visualization

```
s1 = "ABCDEF"  s2 = "ZBCDF"

    ""  Z  B  C  D  F
""   0  0  0  0  0  0
 A   0  0  0  0  0  0
 B   0  0  1  0  0  0
 C   0  0  0  2  0  0
 D   0  0  0  0  3  0
 E   0  0  0  0  0  0
 F   0  0  0  0  0  1

Maximum = 3 at dp[4][4]
Longest common substring = "BCD"
```

---

## String Transforms

### Snake Case to Camel Case

```python
def snake_to_camel(s: str) -> str:
    """Convert snake_case to camelCase."""
    parts = s.split("_")
    return parts[0] + "".join(word.capitalize() for word in parts[1:])

# "hello_world_foo" → "helloWorldFoo"
```

### Camel Case to Snake Case

```python
def camel_to_snake(s: str) -> str:
    """Convert camelCase to snake_case."""
    result: list[str] = []
    for i, char in enumerate(s):
        if char.isupper() and i > 0:
            result.append('_')
        result.append(char.lower())
    return "".join(result)

# "helloWorldFoo" → "hello_world_foo"
```

### Title Case

```python
def title_case(s: str) -> str:
    """Convert string to title case (capitalize first letter of each word)."""
    return " ".join(word.capitalize() for word in s.split())

# "hello world foo" → "Hello World Foo"
```

### Pig Latin

```python
def pig_latin(s: str) -> str:
    """Convert word to Pig Latin."""
    vowels = "aeiouAEIOU"
    if s[0] in vowels:
        return s + "way"
    # Move consonants to end and add "ay"
    for i, char in enumerate(s):
        if char in vowels:
            return s[i:] + s[:i] + "ay"
    return s + "ay"

# "hello" → "ellohay"
# "apple" → "appleway"
# "string" → "ingstray"
```

---

## Practice Exercises

### Exercise 1: Valid Palindrome II
```python
def valid_palindrome_ii(s: str) -> bool:
    """Check if s can be palindrome by removing at most one character."""
    def is_palindrome(left: int, right: int) -> bool:
        while left < right:
            if s[left] != s[right]:
                return False
            left += 1
            right -= 1
        return True

    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return is_palindrome(left + 1, right) or is_palindrome(left, right - 1)
        left += 1
        right -= 1
    return True
```

### Exercise 2: Group Anagrams
```python
from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    """Group strings that are anagrams of each other."""
    groups: dict[str, list[str]] = defaultdict(list)
    for s in strs:
        key = "".join(sorted(s))
        groups[key].append(s)
    return list(groups.values())
```

### Exercise 3: Longest Substring Without Repeating
```python
def length_of_longest_substring(s: str) -> int:
    """Find length of longest substring without repeating characters."""
    char_index: dict[str, int] = {}
    max_len = 0
    start = 0
    for end, char in enumerate(s):
        if char in char_index and char_index[char] >= start:
            start = char_index[char] + 1
        char_index[char] = end
        max_len = max(max_len, end - start + 1)
    return max_len
```

### Exercise 4: Minimum Window Substring
```python
from collections import Counter

def min_window(s: str, t: str) -> str:
    """Find minimum window in s containing all characters of t."""
    if not s or not t:
        return ""

    need = Counter(t)
    missing = len(t)
    start = 0
    best_start, best_len = 0, float('inf')

    for end, char in enumerate(s):
        if need[char] > 0:
            missing -= 1
        need[char] -= 1

        while missing == 0:
            if end - start + 1 < best_len:
                best_len = end - start + 1
                best_start = start
            need[s[start]] += 1
            if need[s[start]] > 0:
                missing += 1
            start += 1

    return "" if best_len == float('inf') else s[best_start:best_start + best_len]
```

### Exercise 5: Decode String
```python
def decode_string(s: str) -> str:
    """Decode string like '3[a2[c]]' → 'accaccacc'."""
    stack: list[str] = []
    num_stack: list[int] = []
    current_num = 0
    current_str = ""

    for char in s:
        if char.isdigit():
            current_num = current_num * 10 + int(char)
        elif char == '[':
            stack.append(current_str)
            num_stack.append(current_num)
            current_str = ""
            current_num = 0
        elif char == ']':
            current_str = stack.pop() + current_str * num_stack.pop()
        else:
            current_str += char

    return current_str
```

---

## Summary

| Technique | Time | Space | Key Insight |
|-----------|------|-------|-------------|
| Anagram check (count) | O(n) | O(k) | Character frequency comparison |
| Palindrome (two pointers) | O(n) | O(1) | Compare from both ends |
| Rotation (concat trick) | O(n) | O(n) | s2 in s1+s1 |
| Compression | O(n) | O(n) | Count consecutive chars |
| Reverse words | O(n) | O(n) | Reverse all, then each word |
| Remove duplicates | O(n) | O(k) | Track seen characters |
| Longest common substring | O(mn) | O(mn) | DP with 2D table |

---

*Next: [Pattern-Matching.md](./Pattern-Matching.md) — Brute force, KMP, Rabin-Karp, and Z-algorithm implementations.*
