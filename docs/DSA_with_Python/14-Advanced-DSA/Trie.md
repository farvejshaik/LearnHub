# Trie (Prefix Tree)

> A tree-like data structure for efficient prefix-based operations on strings.

**Phase:** 5 - Advanced DSA | **Time:** 1h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Segment-Tree.md)

---

## Table of Contents

1. [What is a Trie?](#what-is-a-trie)
2. [TrieNode Class](#trienode-class)
3. [Trie Implementation](#trie-implementation)
4. [Insert Operation](#insert-operation)
5. [Search Operation](#search-operation)
6. [StartsWith (Prefix Matching)](#startswith-prefix-matching)
7. [Visual Walkthrough](#visual-walkthrough)
8. [Delete Operation](#delete-operation)
9. [Applications](#applications)
10. [Complexity Analysis](#complexity-analysis)

---

## What is a Trie?

> **Definition:** A Trie (from "re**trie**val") is a tree-like data structure where each node represents a character. Paths from root to nodes represent strings or prefixes.

```
Trie Properties:

1. Root node is empty (no character)
2. Each node has at most ALPHABET_SIZE children
3. Each edge represents a character
4. Nodes mark end of complete words
5. Shared prefixes share the same path
```

### Trie vs Other Structures

```
Operation         HashMap     Trie        Sorted Array
──────────────────────────────────────────────────────
Insert            O(1)        O(m)        O(n)
Search            O(1)        O(m)        O(log n)
Prefix Search     O(n)        O(m)        O(log n + k)
Delete            O(1)        O(m)        O(n)
Ordered traverse  O(n log n)  O(n)        O(n)

m = key length, n = number of keys, k = number of matches
```

---

## TrieNode Class

```python
class TrieNode:
    """A single node in the Trie."""

    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_end: bool = False
```

### Node Structure

```
TrieNode:
┌──────────────────────┐
│ children: dict       │
│   {'a': TrieNode,    │
│    'b': TrieNode,    │
│    ...}              │
│ is_end: bool         │
│   True/False         │
└──────────────────────┘
```

---

## Trie Implementation

```python
class Trie:
    """
    Trie (Prefix Tree) for efficient string operations.

    Supports insert, search, and startsWith operations.
    """

    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        """
        Insert a word into the Trie.

        Time: O(m) where m = len(word)
        Space: O(m) in worst case
        """
        node = self.root
        for char in word:
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]
        node.is_end = True

    def search(self, word: str) -> bool:
        """
        Check if an exact word exists in the Trie.

        Time: O(m) where m = len(word)
        """
        node = self._find_node(word)
        return node is not None and node.is_end

    def starts_with(self, prefix: str) -> bool:
        """
        Check if any word starts with the given prefix.

        Time: O(m) where m = len(prefix)
        """
        return self._find_node(prefix) is not None

    def _find_node(self, prefix: str) -> TrieNode | None:
        """Traverse the Trie following the prefix path."""
        node = self.root
        for char in prefix:
            if char not in node.children:
                return None
            node = node.children[char]
        return node
```

---

## Insert Operation

```
Insert "cat", "car", "card", "dog":

Step 1: Insert "cat"
Root
  └── c
       └── a
            └── t (is_end=True)

Step 2: Insert "car" (shares "ca" prefix)
Root
  └── c
       └── a
            ├── t (is_end=True)
            └── r (is_end=True)

Step 3: Insert "card" (extends "car")
Root
  └── c
       └── a
            ├── t (is_end=True)
            └── r (is_end=True)
                 └── d (is_end=True)

Step 4: Insert "dog"
Root
  ├── c
  │    └── a
  │         ├── t (is_end=True)
  │         └── r (is_end=True)
  │              └── d (is_end=True)
  └── d
       └── o
            └── g (is_end=True)
```

---

## Search Operation

```
Search "car":
  Root → c → a → r (is_end=True) → FOUND!

Search "ca":
  Root → c → a (is_end=False) → NOT FOUND (prefix only)

Search "cap":
  Root → c → a → ✗ 'p' not found → NOT FOUND
```

### Search Visualization

```python
def search_visual(self, word: str) -> bool:
    """Search with step-by-step visualization."""
    node = self.root
    path = ["Root"]

    for char in word:
        if char not in node.children:
            path.append(f"✗ '{char}' not found")
            print(f"  Search '{word}': {' → '.join(path)}")
            return False
        node = node.children[char]
        path.append(char)

    result = node.is_end
    status = "FOUND" if result else "NOT FOUND (prefix only)"
    path.append(status)
    print(f"  Search '{word}': {' → '.join(path)}")
    return result
```

---

## StartsWith (Prefix Matching)

Prefix matching checks if ANY word starts with the given prefix. Same as search but doesn't require `is_end`.

```
StartsWith "car":
  Root → c → a → r → Path exists → True

StartsWith "carz":
  Root → c → a → r → ✗ 'z' not found → False
```

---

## Visual Walkthrough

```
Trie with: "apple", "app", "apply", "bat", "ball"

Root ──→ a ──→ p ──→ p ★ ──→ l ──→ e ★
                        └──→ y ★
     └──→ b ──→ a ──→ t ★
                      └──→ l ──→ l ★

★ = is_end = True
```

---

## Delete Operation

```python
def delete(self, word: str) -> bool:
    """
    Delete a word from the Trie.

    Time: O(m) where m = len(word)
    """
    def _delete_helper(node: TrieNode, word: str, depth: int) -> bool:
        if depth == len(word):
            if not node.is_end:
                return False
            node.is_end = False
            return len(node.children) == 0

        char = word[depth]
        if char not in node.children:
            return False

        should_delete_child = _delete_helper(
            node.children[char], word, depth + 1
        )

        if should_delete_child:
            del node.children[char]
            return len(node.children) == 0 and not node.is_end

        return False

    return _delete_helper(self.root, word, 0)
```

### Delete Walkthrough

```
Before deleting "car":
Root ──→ c ──→ a ──→ t ★
                   └──→ r ★ ──→ d ★

After deleting "car":
Root ──→ c ──→ a ──→ t ★
                   └──→ r ──→ d ★
  ("card" still exists, 'r' is no longer end-of-word)
```

---

## Applications

### 1. AutoComplete

```python
def autocomplete(self, prefix: str) -> list[str]:
    """Find all words starting with the given prefix."""
    results: list[str] = []
    node = self._find_node(prefix)

    if node is None:
        return results

    self._collect_words(node, list(prefix), results)
    return results

def _collect_words(
    self, node: TrieNode, path: list[str], results: list[str]
) -> None:
    """DFS to collect all words from a given node."""
    if node.is_end:
        results.append("".join(path))

    for char, child_node in sorted(node.children.items()):
        path.append(char)
        self._collect_words(child_node, path, results)
        path.pop()
```

**Example:**
```
Trie: "cat", "car", "card", "care", "dog", "do", "done"

autocomplete("car") → ["car", "card", "care"]
autocomplete("do")  → ["do", "done"]
```

### 2. Spell Checker

```python
class SpellChecker:
    """Simple spell checker using Trie."""

    def __init__(self) -> None:
        self.trie = Trie()

    def load_dictionary(self, words: list[str]) -> None:
        for word in words:
            self.trie.insert(word.lower())

    def check(self, word: str) -> bool:
        return self.trie.search(word.lower())

    def suggest(self, word: str) -> list[str]:
        """Suggest corrections by prefix matching."""
        return self.trie.autocomplete(word.lower())[:5]


# Usage
checker = SpellChecker()
checker.load_dictionary(["apple", "application", "apply", "banana"])
print(checker.check("apple"))   # True
print(checker.suggest("app"))   # ["apple", "application", "apply"]
```

### 3. Word Search in Grid

```python
def find_words_in_grid(
    grid: list[list[str]], words: list[str]
) -> list[str]:
    """
    Find all words from list that exist in the grid.

    Time: O(M × N × 4^L) where M×N = grid, L = max word length
    Space: O(K × L) for Trie where K = number of words
    """
    trie = Trie()
    for word in words:
        trie.insert(word)

    rows, cols = len(grid), len(grid[0])
    found: list[str] = []

    def dfs(r: int, c: int, node: TrieNode, path: list[str]) -> None:
        if node.is_end:
            word = "".join(path)
            if word not in found:
                found.append(word)

        if r < 0 or r >= rows or c < 0 or c >= cols:
            return

        char = grid[r][c]
        if char == "#" or char not in node.children:
            return

        grid[r][c] = "#"
        path.append(char)
        for dr, dc in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            dfs(r + dr, c + dc, node.children[char], path)
        path.pop()
        grid[r][c] = char

    for r in range(rows):
        for c in range(cols):
            dfs(r, c, trie.root, [])

    return found
```

---

## Complexity Analysis

| Operation | Time | Space |
|-----------|------|-------|
| Insert | O(m) | O(m) |
| Search | O(m) | O(1) |
| StartsWith | O(m) | O(1) |
| Delete | O(m) | O(m) |
| Autocomplete | O(p + k) | O(k) |

> `m` = word length, `p` = prefix length, `k` = number of results

---

## Common Mistakes

1. **Forgetting `is_end`** — A prefix match isn't a word match
2. **Not marking deletion properly** — Don't remove nodes that are part of other words
3. **Case sensitivity** — Decide early if Trie is case-sensitive
4. **Memory overhead** — Each node has dict overhead; use arrays for fixed alphabets

---

## Practice Problems

1. [Implement Trie (LeetCode 208)](https://leetcode.com/problems/implement-trie-prefix-tree/)
2. [Design Add and Search Words (LeetCode 211)](https://leetcode.com/problems/design-add-and-search-words-data-structure/)
3. [Word Search II (LeetCode 212)](https://leetcode.com/problems/word-search-ii/)
4. [Replace Words (LeetCode 648)](https://leetcode.com/problems/replace-words/)
5. [Longest Word in Dictionary (LeetCode 720)](https://leetcode.com/problems/longest-word-in-dictionary/)

---

## Key Takeaways

1. Trie enables O(m) prefix operations where m = key length
2. Shared prefixes save space — "cat", "car", "card" share "ca"
3. `is_end` flag distinguishes complete words from prefixes
4. Autocomplete = prefix search + DFS to collect all words
5. Compressed Trie (Radix Tree) reduces space by merging single-child paths

---

*Next: [Segment-Tree.md](./Segment-Tree.md) for range query operations*
