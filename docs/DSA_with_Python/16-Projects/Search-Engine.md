# Search Engine Project

> Build a functional search engine using Trie, HashMap, and Inverted Index — the same foundations used by Google.

## Project Overview

This project implements a search engine that can:
- Index documents by their content
- Search for documents matching a query
- Rank results by relevance
- Support prefix-based autocomplete
- Handle multiple search modes (exact, fuzzy, boolean)

## Features

```
Core Features:
├── Document indexing with tokenization
├── Inverted index for fast lookup
├── Trie-based autocomplete
├── TF-IDF ranking
├── Boolean search (AND, OR, NOT)
├── Phrase search
└── Search result highlighting

Advanced Features:
├── Fuzzy matching (edit distance)
├── PageRank-style importance
├── Search suggestions
└── Query expansion
```

## Data Structures Used

### 1. Trie — Prefix Search & Autocomplete

```python
class TrieNode:
    """A single node in the Trie."""

    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_end: bool = False
        self.frequency: int = 0


class Trie:
    """Prefix tree for autocomplete and prefix matching."""

    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for char in word.lower():
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]
        node.is_end = True
        node.frequency += 1

    def search(self, word: str) -> bool:
        node = self._find_node(word)
        return node is not None and node.is_end

    def starts_with(self, prefix: str) -> bool:
        return self._find_node(prefix) is not None

    def autocomplete(self, prefix: str, max_results: int = 10) -> list[str]:
        node = self._find_node(prefix)
        if not node:
            return []

        results: list[tuple[str, int]] = []
        self._dfs(node, prefix.lower(), results)
        results.sort(key=lambda x: x[1], reverse=True)
        return [word for word, _ in results[:max_results]]

    def _find_node(self, prefix: str) -> TrieNode | None:
        node = self.root
        for char in prefix.lower():
            if char not in node.children:
                return None
            node = node.children[char]
        return node

    def _dfs(
        self, node: TrieNode, prefix: str, results: list[tuple[str, int]]
    ) -> None:
        if node.is_end:
            results.append((prefix, node.frequency))
        for char, child in node.children.items():
            self._dfs(child, prefix + char, results)
```

**Complexity**:
- Insert: O(m) where m = word length
- Search: O(m)
- Autocomplete: O(m + k) where k = results collected

### 2. Inverted Index — Document Lookup

```python
from collections import defaultdict
from math import log


class InvertedIndex:
    """Maps words to the documents containing them."""

    def __init__(self) -> None:
        self.index: dict[str, set[str]] = defaultdict(set)
        self.doc_lengths: dict[str, int] = {}
        self.total_docs: int = 0
        self.doc_freq: dict[str, int] = defaultdict(int)

    def add_document(self, doc_id: str, text: str) -> None:
        tokens = self._tokenize(text)
        self.doc_lengths[doc_id] = len(tokens)
        self.total_docs += 1

        unique_tokens = set(tokens)
        for token in unique_tokens:
            self.index[token].add(doc_id)
            self.doc_freq[token] += 1

    def search(self, query: str) -> dict[str, float]:
        tokens = self._tokenize(query)
        if not tokens:
            return {}

        # Get document sets for each token
        doc_sets = [self.index.get(token, set()) for token in tokens]

        # Intersection for AND semantics
        if not doc_sets:
            return {}
        result_docs = doc_sets[0]
        for doc_set in doc_sets[1:]:
            result_docs = result_docs & doc_set

        # Calculate TF-IDF scores
        scores: dict[str, float] = {}
        for doc_id in result_docs:
            score = self._tfidf_score(doc_id, tokens)
            scores[doc_id] = score

        return dict(sorted(scores.items(), key=lambda x: x[1], reverse=True))

    def _tfidf_score(self, doc_id: str, query_tokens: list[str]) -> float:
        score = 0.0
        doc_length = self.doc_lengths[doc_id]
        for token in query_tokens:
            tf = self.index[token].count(doc_id) / doc_length if doc_length > 0 else 0
            idf = log(self.total_docs / (1 + self.doc_freq[token]))
            score += tf * idf
        return score

    def _tokenize(self, text: str) -> list[str]:
        return [
            word.lower()
            for word in text.split()
            if len(word) > 2
        ]
```

**Complexity**:
- Add document: O(n) where n = tokens in document
- Search: O(k) where k = unique query tokens

### 3. HashMap — Document Storage

```python
@dataclass
class Document:
    """Represents a indexed document."""

    doc_id: str
    title: str
    content: str
    url: str = ""
    rank: float = 0.0


class DocumentStore:
    """HashMap-based storage for documents."""

    def __init__(self) -> None:
        self.documents: dict[str, Document] = {}

    def add(self, doc: Document) -> None:
        self.documents[doc.doc_id] = doc

    def get(self, doc_id: str) -> Document | None:
        return self.documents.get(doc_id)

    def remove(self, doc_id: str) -> bool:
        if doc_id in self.documents:
            del self.documents[doc_id]
            return True
        return False

    def size(self) -> int:
        return len(self.documents)
```

### 4. MinHeap — Top-K Results

```python
import heapq


class TopKResults:
    """Maintains top-K results using a min-heap."""

    def __init__(self, k: int = 10) -> None:
        self.k = k
        self.heap: list[tuple[float, str]] = []

    def add(self, score: float, doc_id: str) -> None:
        if len(self.heap) < self.k:
            heapq.heappush(self.heap, (score, doc_id))
        elif score > self.heap[0][0]:
            heapq.heapreplace(self.heap, (score, doc_id))

    def get_results(self) -> list[tuple[float, str]]:
        return sorted(self.heap, reverse=True)
```

## Architecture

```
┌─────────────────────────────────────────────────┐
│                  SearchEngine                    │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │   Trie   │  │ Inverted │  │  Document    │  │
│  │(Autocomplete)│ │  Index  │  │   Store      │  │
│  └──────────┘  └──────────┘  └──────────────┘  │
│       │              │               │          │
│       └──────────────┼───────────────┘          │
│                      ▼                          │
│              ┌──────────────┐                   │
│              │   Ranker     │                   │
│              │  (TF-IDF)    │                   │
│              └──────────────┘                   │
│                      │                          │
│                      ▼                          │
│              ┌──────────────┐                   │
│              │   Results    │                   │
│              │  (Top-K)     │                   │
│              └──────────────┘                   │
└─────────────────────────────────────────────────┘
```

## Complete Implementation

```python
from __future__ import annotations

import re
from collections import defaultdict
from dataclasses import dataclass, field
from math import log
import heapq


@dataclass
class Document:
    doc_id: str
    title: str
    content: str
    url: str = ""
    rank: float = 0.0


class SearchEngine:
    """
    A search engine combining Trie, Inverted Index, and TF-IDF ranking.

    Usage:
        engine = SearchEngine()
        engine.add_document("doc1", "Title", "Content here")
        results = engine.search("content")
    """

    def __init__(self) -> None:
        self.trie = Trie()
        self.inverted_index = InvertedIndex()
        self.documents: dict[str, Document] = {}
        self.word_docs: dict[str, set[str]] = defaultdict(set)

    def add_document(
        self, doc_id: str, title: str, content: str, url: str = ""
    ) -> None:
        doc = Document(doc_id=doc_id, title=title, content=content, url=url)
        self.documents[doc_id] = doc

        # Index content
        tokens = self._tokenize(content)
        self.inverted_index.add_document(doc_id, tokens)

        # Index words in Trie for autocomplete
        unique_words = set(tokens)
        for word in unique_words:
            self.trie.insert(word)
            self.word_docs[word].add(doc_id)

    def search(self, query: str, max_results: int = 10) -> list[Document]:
        tokens = self._tokenize(query)
        if not tokens:
            return []

        # Get candidate documents
        candidate_docs: set[str] | None = None
        for token in tokens:
            docs = self.word_docs.get(token, set())
            if candidate_docs is None:
                candidate_docs = docs.copy()
            else:
                candidate_docs &= docs  # AND semantics

        if not candidate_docs:
            return []

        # Rank by TF-IDF
        scored: list[tuple[float, str]] = []
        for doc_id in candidate_docs:
            score = self._tfidf_score(doc_id, tokens)
            scored.append((score, doc_id))

        scored.sort(reverse=True)

        # Return top results
        results = []
        for score, doc_id in scored[:max_results]:
            doc = self.documents[doc_id]
            doc.rank = score
            results.append(doc)

        return results

    def autocomplete(self, prefix: str, max_results: int = 5) -> list[str]:
        return self.trie.autocomplete(prefix, max_results)

    def _tfidf_score(self, doc_id: str, query_tokens: list[str]) -> float:
        score = 0.0
        doc = self.documents[doc_id]
        doc_tokens = self._tokenize(doc.content)
        doc_length = len(doc_tokens)

        if doc_length == 0:
            return 0.0

        token_counts = defaultdict(int)
        for token in doc_tokens:
            token_counts[token] += 1

        total_docs = len(self.documents)
        for token in query_tokens:
            tf = token_counts.get(token, 0) / doc_length
            df = len(self.word_docs.get(token, set()))
            idf = log(total_docs / (1 + df)) if df > 0 else 0
            score += tf * idf

        return score

    def _tokenize(self, text: str) -> list[str]:
        words = re.findall(r'\b[a-zA-Z0-9]+\b', text.lower())
        return [w for w in words if len(w) > 1]
```

## Testing

```python
import pytest


class TestSearchEngine:
    def setup_method(self) -> None:
        self.engine = SearchEngine()
        self.engine.add_document(
            "doc1", "Python Guide", "Python is a programming language"
        )
        self.engine.add_document(
            "doc2", "Java Guide", "Java is a programming language"
        )
        self.engine.add_document(
            "doc3", "Python Data", "Python data structures and algorithms"
        )

    def test_basic_search(self) -> None:
        results = self.engine.search("python")
        assert len(results) >= 2
        assert results[0].doc_id in ("doc1", "doc3")

    def test_no_results(self) -> None:
        results = self.engine.search("xyz")
        assert len(results) == 0

    def test_autocomplete(self) -> None:
        suggestions = self.engine.autocomplete("pyth")
        assert "python" in suggestions

    def test_autocomplete_empty(self) -> None:
        suggestions = self.engine.autocomplete("zzz")
        assert len(suggestions) == 0

    def test_document_count(self) -> None:
        assert len(self.engine.documents) == 3

    def test_ranking(self) -> None:
        results = self.engine.search("python data")
        assert len(results) >= 1
        assert results[0].doc_id == "doc3"  # Has both words
```

## Extensions

```
Try adding these features:
├── Fuzzy search using edit distance
├── Boolean operators (AND, OR, NOT)
├── Phrase search with position tracking
├── File indexing (read from .txt files)
├── Web crawler to auto-index pages
└── REST API using FastAPI
```

---

**Next:** [Route-Finder.md](./Route-Finder.md) — Build a pathfinding system with Dijkstra and A*
