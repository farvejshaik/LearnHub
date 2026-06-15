# Advanced DSA: Practice Problems

> Solve 8 problems from Easy to Hard to master Trie, Segment Tree, Fenwick Tree, and Disjoint Set.

**Phase:** 5 - Advanced DSA | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Disjoint-Set.md) | [Next](../15-Systematic-Interview-Prep/README.md)

---

## Table of Contents

1. [Easy Problems](#easy-problems)
   - [Implement Trie](#1-implement-trie)
   - [Number of Provinces](#2-number-of-provinces)
2. [Medium Problems](#medium-problems)
   - [Design Add and Search Words](#3-design-add-and-search-words-data-structure)
   - [Redundant Connection](#4-redundant-connection)
   - [Count of Smaller Numbers After Self](#5-count-of-smaller-numbers-after-self)
   - [Range Sum Query - Mutable](#6-range-sum-query---mutable)
3. [Hard Problems](#hard-problems)
   - [Word Search II](#7-word-search-ii)
   - [Accounts Merge](#8-accounts-merge)

---

## Easy Problems

### 1. Implement Trie

**Difficulty:** Easy | **LeetCode:** 208 | **Topic:** Trie

> Implement a Trie with insert, search, and startsWith operations.

```python
class TrieNode:
    __slots__ = ("children", "is_end")

    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_end: bool = False


class Trie:
    """
    Trie (Prefix Tree) for efficient string operations.

    Time: O(m) for insert/search/startsWith
    Space: O(m) per word where m = word length
    """

    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for char in word:
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]
        node.is_end = True

    def search(self, word: str) -> bool:
        node = self._find(word)
        return node is not None and node.is_end

    def starts_with(self, prefix: str) -> bool:
        return self._find(prefix) is not None

    def _find(self, prefix: str) -> TrieNode | None:
        node = self.root
        for char in prefix:
            if char not in node.children:
                return None
            node = node.children[char]
        return node


# Test
trie = Trie()
trie.insert("apple")
print(trie.search("apple"))      # True
print(trie.search("app"))        # False
print(trie.starts_with("app"))   # True
trie.insert("app")
print(trie.search("app"))        # True
```

**Pattern:** Trie fundamentals — each node represents a character; paths from root represent strings.

---

### 2. Number of Provinces

**Difficulty:** Easy | **LeetCode:** 547 | **Topic:** Disjoint Set

> Count the number of connected components (provinces) in a graph.

```python
class Solution:
    def find_circle_num(self, isConnected: list[list[int]]) -> int:
        """
        Count connected components using Union-Find.

        Time: O(n² × α(n))
        Space: O(n)
        """
        n = len(isConnected)
        parent = list(range(n))
        rank = [0] * n

        def find(x: int) -> int:
            if parent[x] != x:
                parent[x] = find(parent[x])
            return parent[x]

        def union(x: int, y: int) -> bool:
            rx, ry = find(x), find(y)
            if rx == ry:
                return False
            if rank[rx] < rank[ry]:
                rx, ry = ry, rx
            parent[ry] = rx
            if rank[rx] == rank[ry]:
                rank[rx] += 1
            return True

        for i in range(n):
            for j in range(i + 1, n):
                if isConnected[i][j] == 1:
                    union(i, j)

        return len({find(i) for i in range(n)})


# Test
sol = Solution()
print(sol.find_circle_num([[1, 1, 0], [1, 1, 0], [0, 0, 1]]))  # 2
print(sol.find_circle_num([[1, 0, 0], [0, 1, 0], [0, 0, 1]]))  # 3
```

**Pattern:** Union edges, then count unique roots.

---

## Medium Problems

### 3. Design Add and Search Words Data Structure

**Difficulty:** Medium | **LeetCode:** 211 | **Topic:** Trie

> Design a data structure that supports adding words and searching with wildcard '.'.

```python
class TrieNode:
    __slots__ = ("children", "is_end")

    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_end: bool = False


class WordDictionary:
    """
    Word Dictionary with wildcard search support.

    Time: O(m) for addWord, O(26^m) worst case for search with '.'
    """

    def __init__(self) -> None:
        self.root = TrieNode()

    def add_word(self, word: str) -> None:
        node = self.root
        for char in word:
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]
        node.is_end = True

    def search(self, word: str) -> bool:
        return self._search_node(self.root, word, 0)

    def _search_node(
        self, node: TrieNode, word: str, index: int
    ) -> bool:
        if index == len(word):
            return node.is_end

        char = word[index]
        if char == ".":
            for child in node.children.values():
                if self._search_node(child, word, index + 1):
                    return True
            return False

        if char not in node.children:
            return False

        return self._search_node(node.children[char], word, index + 1)


# Test
wd = WordDictionary()
wd.add_word("bad")
wd.add_word("dad")
wd.add_word("mad")
print(wd.search("bad"))    # True
print(wd.search(".ad"))    # True
print(wd.search("b.."))    # True
print(wd.search("b.a"))    # False
```

**Pattern:** Trie + DFS for wildcard matching — '.' branches into all children.

---

### 4. Redundant Connection

**Difficulty:** Medium | **LeetCode:** 684 | **Topic:** Disjoint Set

> Find the edge that creates a cycle when added to a tree.

```python
class Solution:
    def find_redundant_connection(
        self, edges: list[list[int]]
    ) -> list[int]:
        """
        Find the edge that creates a cycle.

        Time: O(n × α(n))
        Space: O(n)
        """
        parent = list(range(len(edges) + 1))
        rank = [0] * (len(edges) + 1)

        def find(x: int) -> int:
            if parent[x] != x:
                parent[x] = find(parent[x])
            return parent[x]

        def union(x: int, y: int) -> bool:
            rx, ry = find(x), find(y)
            if rx == ry:
                return False
            if rank[rx] < rank[ry]:
                rx, ry = ry, rx
            parent[ry] = rx
            if rank[rx] == rank[ry]:
                rank[rx] += 1
            return True

        for u, v in edges:
            if not union(u, v):
                return [u, v]

        return []


# Test
sol = Solution()
print(sol.find_redundant_connection([[1, 2], [1, 3], [2, 3]]))  # [2, 3]
print(sol.find_redundant_connection(
    [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]
))  # [1, 4]
```

**Pattern:** The first edge connecting two already-connected nodes creates the cycle.

---

### 5. Count of Smaller Numbers After Self

**Difficulty:** Medium | **LeetCode:** 315 | **Topic:** Fenwick Tree

> Count smaller elements to the right of each element.

```python
class Solution:
    def count_smaller(self, nums: list[int]) -> list[int]:
        """
        Count smaller elements to the right using Fenwick Tree.

        Time: O(n log n)
        Space: O(n)
        """
        if not nums:
            return []

        sorted_nums = sorted(set(nums))
        rank = {v: i + 1 for i, v in enumerate(sorted_nums)}

        tree = [0] * (len(sorted_nums) + 2)
        n = len(tree)
        result = [0] * len(nums)

        def update(i: int) -> None:
            while i < n:
                tree[i] += 1
                i += i & (-i)

        def query(i: int) -> int:
            s = 0
            while i > 0:
                s += tree[i]
                i -= i & (-i)
            return s

        for i in range(len(nums) - 1, -1, -1):
            r = rank[nums[i]]
            result[i] = query(r - 1)
            update(r)

        return result


# Test
sol = Solution()
print(sol.count_smaller([5, 2, 6, 1]))  # [2, 1, 1, 0]
print(sol.count_smaller([-1]))           # [0]
```

**Pattern:** Fenwick Tree + Coordinate Compression — process right-to-left.

---

### 6. Range Sum Query - Mutable

**Difficulty:** Medium | **LeetCode:** 307 | **Topic:** Fenwick Tree

> Design a data structure that supports point updates and range sum queries.

```python
class NumArray:
    """
    Mutable array with range sum queries using Fenwick Tree.

    Time: O(log n) for update and sumRange
    Space: O(n)
    """

    def __init__(self, nums: list[int]) -> None:
        self.n = len(nums)
        self.nums = nums[:]
        self.tree = [0] * (self.n + 1)

        for i, val in enumerate(nums):
            self._add(i + 1, val)

    def _add(self, index: int, delta: int) -> None:
        while index <= self.n:
            self.tree[index] += delta
            index += index & (-index)

    def update(self, index: int, val: int) -> None:
        delta = val - self.nums[index]
        self.nums[index] = val
        self._add(index + 1, delta)

    def _query(self, index: int) -> int:
        result = 0
        i = index + 1
        while i > 0:
            result += self.tree[i]
            i -= i & (-i)
        return result

    def sum_range(self, left: int, right: int) -> int:
        return self._query(right) - (
            self._query(left - 1) if left > 0 else 0
        )


# Test
na = NumArray([1, 3, 5])
print(na.sum_range(0, 2))  # 9
na.update(1, 2)
print(na.sum_range(0, 2))  # 8
```

**Pattern:** Fenwick Tree for mutable prefix sums.

---

## Hard Problems

### 7. Word Search II

**Difficulty:** Hard | **LeetCode:** 212 | **Topic:** Trie

> Find all words from a dictionary that exist in a 2D grid.

```python
class TrieNode:
    __slots__ = ("children", "word")

    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.word: str | None = None


class Solution:
    def find_words(
        self, board: list[list[str]], words: list[str]
    ) -> list[str]:
        """
        Find all words from list that exist in the grid.

        Time: O(M × N × 4 × 3^(L-1))
        Space: O(K × L) for Trie
        """
        root = TrieNode()
        for word in words:
            node = root
            for char in word:
                if char not in node.children:
                    node.children[char] = TrieNode()
                node = node.children[char]
            node.word = word

        rows, cols = len(board), len(board[0])
        found: list[str] = []

        def dfs(r: int, c: int, node: TrieNode) -> None:
            if node.word:
                found.append(node.word)
                node.word = None

            if r < 0 or r >= rows or c < 0 or c >= cols:
                return

            char = board[r][c]
            if char == "#" or char not in node.children:
                return

            board[r][c] = "#"
            for dr, dc in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
                dfs(r + dr, c + dc, node.children[char])
            board[r][c] = char

        for r in range(rows):
            for c in range(cols):
                dfs(r, c, root)

        return found


# Test
sol = Solution()
board = [
    ["o", "a", "a", "n"],
    ["e", "t", "a", "e"],
    ["i", "h", "k", "r"],
    ["i", "f", "l", "v"],
]
print(sol.find_words(board, ["oath", "pea", "eat", "rain"]))
# ["oath", "eat"]
```

**Pattern:** Build Trie from words; DFS from each cell, pruning when prefix doesn't exist.

---

### 8. Accounts Merge

**Difficulty:** Hard | **LeetCode:** 721 | **Topic:** Disjoint Set

> Merge accounts that share common email addresses.

```python
class Solution:
    def accounts_merge(
        self, accounts: list[list[str]]
    ) -> list[list[str]]:
        """
        Merge accounts that share common emails.

        Time: O(n × k × α(n))
        Space: O(n × k)
        """
        n = len(accounts)
        parent = list(range(n))
        rank = [0] * n

        def find(x: int) -> int:
            if parent[x] != x:
                parent[x] = find(parent[x])
            return parent[x]

        def union(x: int, y: int) -> bool:
            rx, ry = find(x), find(y)
            if rx == ry:
                return False
            if rank[rx] < rank[ry]:
                rx, ry = ry, rx
            parent[ry] = rx
            if rank[rx] == rank[ry]:
                rank[rx] += 1
            return True

        email_to_id: dict[str, int] = {}
        email_to_name: dict[str, str] = {}

        for i, account in enumerate(accounts):
            name = account[0]
            for email in account[1:]:
                if email in email_to_id:
                    union(i, email_to_id[email])
                email_to_id[email] = i
                email_to_name[email] = name

        groups: dict[int, list[str]] = {}
        for email, acc_id in email_to_id.items():
            root = find(acc_id)
            if root not in groups:
                groups[root] = []
            groups[root].append(email)

        return [
            [email_to_name[emails[0]]] + sorted(emails)
            for emails in groups.values()
        ]


# Test
sol = Solution()
accounts = [
    ["John", "john@a.com", "john@b.com"],
    ["John", "john@a.com", "john@c.com"],
    ["Mary", "mary@a.com"],
]
print(sol.accounts_merge(accounts))
# [["John", "john@a.com", "john@b.com", "john@c.com"],
#  ["Mary", "mary@a.com"]]
```

**Pattern:** Map emails to account IDs; union accounts sharing emails; group by root.

---

## Complexity Cheat Sheet

| Problem | Data Structure | Time | Space |
|---------|---------------|------|-------|
| Implement Trie | Trie | O(m) | O(m) |
| Number of Provinces | Disjoint Set | O(n² × α(n)) | O(n) |
| Word Dictionary | Trie + DFS | O(26^m) worst | O(m) |
| Redundant Connection | Disjoint Set | O(n × α(n)) | O(n) |
| Count Smaller | Fenwick Tree | O(n log n) | O(n) |
| Range Sum Query | Fenwick Tree | O(log n) | O(n) |
| Word Search II | Trie + Backtrack | O(M×N×4×3^L) | O(K×L) |
| Accounts Merge | Disjoint Set | O(n×k×α(n)) | O(n×k) |

## Tips for Solving

1. **Trie problems** — Build Trie from input, then traverse with DFS/backtracking
2. **Disjoint Set problems** — Map elements to IDs, union edges, count unique roots
3. **Fenwick/Segment Tree problems** — Coordinate compress if needed, process in order
4. **Combination problems** — Use multiple structures together (e.g., Trie + DFS)

---

*Congratulations on completing Phase 5: Advanced DSA! Move on to [Interview Preparation](../15-Systematic-Interview-Prep/README.md).*
