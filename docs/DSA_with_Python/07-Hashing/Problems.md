# Hashing Problems — Practice Set

> 9 problems (3 Easy, 4 Medium, 2 Hard) with complete solutions.

**Phase:** 3 - Non-Linear Structures | **Time:** 2.5h

[Back to Index](../README.md) | [Previous: HashSet.md](./HashSet.md) | [Next: ../08-Tree/](../08-Tree/)

---

## Table of Contents

- [Easy (1-3)](#easy)
  - [1. Two Sum](#1-two-sum)
  - [2. Valid Anagram](#2-valid-anagram)
  - [3. Contains Duplicate](#3-contains-duplicate)
- [Medium (4-7)](#medium)
  - [4. Group Anagrams](#4-group-anagrams)
  - [5. Top K Frequent Elements](#5-top-k-frequent-elements)
  - [6. Longest Consecutive Sequence](#6-longest-consecutive-sequence)
  - [7. Subarray Sum Equals K](#7-subarray-sum-equals-k)
- [Hard (8-9)](#hard)
  - [8. Minimum Window Substring](#8-minimum-window-substring)
  - [9. Find All Anagrams in a String](#9-find-all-anagrams-in-a-string)

---

## Easy

### 1. Two Sum

**LeetCode 1** | **Difficulty:** Easy

Find two numbers that add up to a target.

**Key Insight:** Store each number's index in a hashmap. For each number, check if `target - num` exists.

```python
def two_sum(nums: list[int], target: int) -> list[int]:
    """Return indices of two numbers that add to target."""
    seen: dict[int, int] = {}

    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i

    return []  # no solution found


# Test
print(two_sum([2, 7, 11, 15], 9))    # [0, 1]
print(two_sum([3, 2, 4], 6))          # [1, 2]
print(two_sum([3, 3], 6))             # [0, 1]
print(two_sum([1, 2, 3], 7))          # []
```

**Walkthrough:**
```
nums = [2, 7, 11, 15], target = 9

i=0: num=2, complement=7, seen={2:0}
i=1: num=7, complement=2, 2 in seen! → return [0, 1]
```

**Complexity:** O(n) time, O(n) space.

---

### 2. Valid Anagram

**LeetCode 242** | **Difficulty:** Easy

Check if two strings are anagrams of each other.

**Key Insight:** Count character frequencies. Two strings are anagrams iff they have identical frequency maps.

```python
def is_anagram(s: str, t: str) -> bool:
    """Check if t is an anagram of s."""
    if len(s) != len(t):
        return False

    count: dict[str, int] = {}

    for ch in s:
        count[ch] = count.get(ch, 0) + 1

    for ch in t:
        count[ch] = count.get(ch, 0) - 1
        if count[ch] < 0:
            return False

    return True


# Test
print(is_anagram("anagram", "nagaram"))  # True
print(is_anagram("rat", "car"))          # False
print(is_anagram("listen", "silent"))    # True
print(is_anagram("a", "ab"))             # False
```

**Walkthrough:**
```
s = "anagram", t = "nagaram"

Count from s: {a:3, n:1, g:1, r:1, m:1}

Check t:
  n: 1-1=0 ✓
  a: 3-1=2 ✓
  g: 1-1=0 ✓
  a: 2-1=1 ✓
  r: 1-1=0 ✓
  a: 1-1=0 ✓
  m: 1-1=0 ✓

All counts zero → True
```

**Complexity:** O(n) time, O(1) space (at most 26 letters).

---

### 3. Contains Duplicate

**LeetCode 217** | **Difficulty:** Easy

Check if any value appears at least twice.

**Key Insight:** Add elements to a set. If set size stays the same, element was already there.

```python
def contains_duplicate(nums: list[int]) -> bool:
    """Return True if any element appears twice."""
    seen: set[int] = set()
    for num in nums:
        if num in seen:
            return True
        seen.add(num)
    return False


# Test
print(contains_duplicate([1, 2, 3, 1]))  # True
print(contains_duplicate([1, 2, 3, 4]))  # False
print(contains_duplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2]))  # True
```

**Alternative (one-liner):**
```python
def contains_duplicate(nums: list[int]) -> bool:
    return len(nums) != len(set(nums))
```

**Complexity:** O(n) time, O(n) space.

---

## Medium

### 4. Group Anagrams

**LeetCode 49** | **Difficulty:** Medium

Group strings that are anagrams of each other.

**Key Insight:** Two strings are anagrams iff their sorted form is identical. Use sorted string as hashmap key.

```python
from collections import defaultdict


def group_anagrams(strs: list[str]) -> list[list[str]]:
    """Group strings by anagram equivalence."""
    groups: dict[str, list[str]] = defaultdict(list)

    for s in strs:
        key = "".join(sorted(s))
        groups[key].append(s)

    return list(groups.values())


# Test
print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
# [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]

print(group_anagrams([""]))
# [['']]

print(group_anagrams(["a"]))
# [['a']]
```

**Walkthrough:**
```
"eat"  → sorted = "aet" → groups["aet"] = ["eat"]
"tea"  → sorted = "aet" → groups["aet"] = ["eat", "tea"]
"tan"  → sorted = "ant" → groups["ant"] = ["tan"]
"ate"  → sorted = "aet" → groups["aet"] = ["eat", "tea", "ate"]
"nat"  → sorted = "ant" → groups["ant"] = ["tan", "nat"]
"bat"  → sorted = "abt" → groups["abt"] = ["bat"]

Result: [["eat","tea","ate"], ["tan","nat"], ["bat"]]
```

**Complexity:** O(n × k log k) time where k = max string length, O(n × k) space.

---

### 5. Top K Frequent Elements

**LeetCode 347** | **Difficulty:** Medium

Find the k most frequent elements.

**Key Insight:** Count frequencies, then bucket sort by frequency (O(n) solution).

```python
from collections import Counter


def top_k_frequent(nums: list[int], k: int) -> list[int]:
    """Return k most frequent elements."""
    count = Counter(nums)

    # Bucket sort: index = frequency
    buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]
    for num, freq in count.items():
        buckets[freq].append(num)

    result: list[int] = []
    for freq in range(len(buckets) - 1, 0, -1):
        for num in buckets[freq]:
            result.append(num)
            if len(result) == k:
                return result

    return result


# Test
print(top_k_frequent([1, 1, 1, 2, 2, 3], 2))  # [1, 2]
print(top_k_frequent([1], 1))                    # [1]
print(top_k_frequent([4, 1, -1, 2, -1, 2, 3], 2))  # [-1, 2]
```

**Walkthrough:**
```
nums = [1,1,1,2,2,3], k = 2

Count: {1:3, 2:2, 3:1}

Buckets (index = frequency):
  [0]: []
  [1]: [3]
  [2]: [2]
  [3]: [1]

Traverse from highest frequency:
  freq=3: add 1 → result=[1]
  freq=2: add 2 → result=[1,2]
  len(result)=2=k → return [1,2]
```

**Complexity:** O(n) time, O(n) space.

---

### 6. Longest Consecutive Sequence

**LeetCode 128** | **Difficulty:** Medium

Find length of longest consecutive elements sequence.

**Key Insight:** For each number, check if it's the start of a sequence (`num-1` not in set). Then count forward.

```python
def longest_consecutive(nums: list[int]) -> int:
    """Return length of longest consecutive sequence."""
    num_set = set(nums)
    max_length = 0

    for num in num_set:
        # Only start counting from sequence start
        if num - 1 not in num_set:
            current = num
            length = 1

            while current + 1 in num_set:
                current += 1
                length += 1

            max_length = max(max_length, length)

    return max_length


# Test
print(longest_consecutive([100, 4, 200, 1, 3, 2]))  # 4 (1,2,3,4)
print(longest_consecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]))  # 9
print(longest_consecutive([9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]))  # 7
```

**Walkthrough:**
```
nums = [100, 4, 200, 1, 3, 2]
num_set = {100, 4, 200, 1, 3, 2}

Check each number:
  100: 99 not in set → start seq
    101 not in set → length=1
  4: 3 in set → skip (not a start)
  200: 199 not in set → start seq
    201 not in set → length=1
  1: 0 not in set → start seq
    2 in set → length=2
    3 in set → length=3
    4 in set → length=4
    5 not in set → stop
  3: 2 in set → skip
  2: 1 in set → skip

max_length = 4
```

**Complexity:** O(n) time, O(n) space.

---

### 7. Subarray Sum Equals K

**LeetCode 560** | **Difficulty:** Medium

Count the number of subarrays whose sum equals k.

**Key Insight:** Prefix sum + hashmap. If `prefix[j] - prefix[i] = k`, then subarray `i+1..j` sums to k.

```python
def subarray_sum(nums: list[int], k: int) -> int:
    """Count subarrays with sum equal to k."""
    count = 0
    prefix_sum = 0
    seen: dict[int, int] = {0: 1}

    for num in nums:
        prefix_sum += num
        if prefix_sum - k in seen:
            count += seen[prefix_sum - k]
        seen[prefix_sum] = seen.get(prefix_sum, 0) + 1

    return count


# Test
print(subarray_sum([1, 1, 1], 2))          # 2
print(subarray_sum([1, 2, 3], 3))          # 2
print(subarray_sum([1, -1, 0], 0))         # 3
print(subarray_sum([1, 2, 1, 2, 1], 3))   # 4
```

**Walkthrough:**
```
nums = [1, 2, 1, 2, 1], k = 3

prefix_sum=0, seen={0:1}

num=1: prefix=1, 1-3=-2 not seen, seen={0:1, 1:1}
num=2: prefix=3, 3-3=0 seen(×1), count=1, seen={0:1, 1:1, 3:1}
num=1: prefix=4, 4-3=1 seen(×1), count=2, seen={0:1, 1:1, 3:1, 4:1}
num=2: prefix=6, 6-3=3 seen(×1), count=3, seen={0:1, 1:1, 3:1, 4:1, 6:1}
num=1: prefix=7, 7-3=4 seen(×1), count=4, seen={...7:1}

count = 4
```

**Complexity:** O(n) time, O(n) space.

---

## Hard

### 8. Minimum Window Substring

**LeetCode 76** | **Difficulty:** Hard

Find minimum window in s that contains all characters of t.

**Key Insight:** Sliding window with a hashmap tracking character counts. Expand right, contract left when all chars matched.

```python
from collections import Counter


def min_window(s: str, t: str) -> str:
    """Return minimum window substring of s containing all chars of t."""
    if not t or not s:
        return ""

    t_count = Counter(t)
    required = len(t_count)

    window: dict[str, int] = {}
    formed = 0
    left = 0
    min_len = float("inf")
    min_left = 0

    for right, char in enumerate(s):
        window[char] = window.get(char, 0) + 1

        if char in t_count and window[char] == t_count[char]:
            formed += 1

        while formed == required:
            if right - left + 1 < min_len:
                min_len = right - left + 1
                min_left = left

            left_char = s[left]
            window[left_char] -= 1
            if left_char in t_count and window[left_char] < t_count[left_char]:
                formed -= 1
            left += 1

    return "" if min_len == float("inf") else s[min_left:min_left + min_len]


# Test
print(min_window("ADOBECODEBANC", "ABC"))  # "BANC"
print(min_window("a", "a"))                # "a"
print(min_window("a", "aa"))               # ""
print(min_window("abc", "cba"))            # "abc"
```

**Walkthrough:**
```
s = "ADOBECODEBANC", t = "ABC"

t_count = {A:1, B:1, C:1}, required=3

Expand window:
  A: {A:1} formed=1
  D: {A:1,D:1} formed=1
  O: {A:1,D:1,O:1} formed=1
  B: {A:1,D:1,O:1,B:1} formed=2
  E: formed=2
  C: {A:1,D:1,O:1,B:1,E:1,C:1} formed=3 ✓

Contract:
  ADOBEC → length 6, min="ADOBEC"
  Remove A → formed=2
  
Continue expanding to find shorter window...
最终找到 "BANC" (length 4)
```

**Complexity:** O(|s| + |t|) time, O(|s| + |t|) space.

---

### 9. Find All Anagrams in a String

**LeetCode 438** | **Difficulty:** Hard

Find all starting indices of p's anagrams in s.

**Key Insight:** Sliding window with fixed size = len(p). Compare frequency maps.

```python
from collections import Counter


def find_anagrams(s: str, p: str) -> list[int]:
    """Return all start indices where p's anagram begins in s."""
    if len(p) > len(s):
        return []

    p_count = Counter(p)
    s_count: dict[str, int] = {}
    result: list[int] = []
    p_len = len(p)

    # Initialize first window
    for i in range(p_len):
        s_count[s[i]] = s_count.get(s[i], 0) + 1

    if s_count == p_count:
        result.append(0)

    # Slide window
    for i in range(p_len, len(s)):
        # Add new character (right)
        s_count[s[i]] = s_count.get(s[i], 0) + 1

        # Remove old character (left)
        left_char = s[i - p_len]
        s_count[left_char] -= 1
        if s_count[left_char] == 0:
            del s_count[left_char]

        if s_count == p_count:
            result.append(i - p_len + 1)

    return result


# Test
print(find_anagrams("cbaebabacd", "abc"))  # [0, 6]
print(find_anagrams("abab", "ab"))          # [0, 1, 2]
print(find_anagrams("af", "b"))             # []
```

**Walkthrough:**
```
s = "cbaebabacd", p = "abc" (length 3)

p_count = {a:1, b:1, c:1}

Window 0-2: "cba" → {c:1, b:1, a:1} == p_count → result=[0]
Window 1-3: "bae" → {b:1, a:1, e:1} ≠ p_count
Window 2-4: "aeb" → {a:1, e:1, b:1} ≠ p_count
Window 3-5: "eba" → {e:1, b:1, a:1} ≠ p_count
Window 4-6: "bab" → {b:2, a:1} ≠ p_count
Window 5-7: "aba" → {a:2, b:1} ≠ p_count
Window 6-8: "bac" → {b:1, a:1, c:1} == p_count → result=[0,6]
Window 7-9: "acd" → {a:1, c:1, d:1} ≠ p_count

Result: [0, 6]
```

**Complexity:** O(n) time (n = len(s)), O(1) space (at most 26 chars).

---

## Problem Patterns Summary

| Pattern | Problems | Key Technique |
|---------|----------|---------------|
| Frequency counting | 2, 5, 7 | HashMap + Counter |
| Two-sum pattern | 1, 7 | Complement lookup in hashmap |
| Grouping | 4 | Sorted key or frequency key |
| Set uniqueness | 3, 6 | HashSet for O(1) lookup |
| Sliding window + hash | 8, 9 | Fixed/dynamic window with freq map |
| Prefix sum + hash | 7 | Store prefix sums for range queries |

## Tips for Hashing Problems

1. **Two Sum pattern** — store what you've seen, check for complement
2. **Anagram detection** — sort or count frequencies as key
3. **Frequency counter** — `Counter` from collections is your friend
4. **Prefix sums** — store in hashmap for subarray sum problems
5. **Sliding window** — combine with hashmap for substring problems
6. **Set for dedup** — if you only need membership, use set not dict
7. **Defaultdict** — saves key-existence checks

---

**Phase:** 3 - Non-Linear Structures | **Time:** 2.5h
