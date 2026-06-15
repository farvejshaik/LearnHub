# Singly Linked List

> Master the fundamental linked data structure with complete Python implementation.

**Phase:** 2 - Linear Structures | **Time:** 2h

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Doubly.md)

---

## What is a Singly Linked List?

A singly linked list is a linear data structure where each element (node) contains:
1. **Data** - the value stored
2. **Next** - a reference to the next node

Nodes are not stored contiguously in memory. They are connected via pointers, forming a chain.

## Node Structure

```
+------+------+
| Data | Next |──────► +------+------+
+------+------+        | Data | Next |──────► ...
                       +------+------+
```

### ASCII Diagram - Empty List

```
HEAD ──► None
```

### ASCII Diagram - List with 3 Nodes

```
HEAD
  │
  ▼
┌──────┐    ┌──────┐    ┌──────┐
│  10  │───►│  20  │───►│  30  │───► None
└──────┘    └──────┘    └──────┘
```

### ASCII Diagram - Insert at Head

```
BEFORE:
HEAD
  │
  ▼
┌──────┐    ┌──────┐    ┌──────┐
│  10  │───►│  20  │───►│  30  │───► None
└──────┘    └──────┘    └──────┘

NEW NODE: [5]

AFTER:
HEAD
  │
  ▼
┌──────┐    ┌──────┐    ┌──────┐    ┌──────┐
│   5  │───►│  10  │───►│  20  │───►│  30  │───► None
└──────┘    └──────┘    └──────┘    └──────┘
```

### ASCII Diagram - Delete Head

```
BEFORE:
HEAD
  │
  ▼
┌──────┐    ┌──────┐    ┌──────┐
│  10  │───►│  20  │───►│  30  │───► None
└──────┘    └──────┘    └──────┘

AFTER:
HEAD
  │
  ▼
┌──────┐    ┌──────┐
│  20  │───►│  30  │───► None
└──────┘    └──────┘
```

## Python Implementation

### Node Class

```python
class Node:
    """A single node in a singly linked list."""

    def __init__(self, data: int) -> None:
        self.data: int = data
        self.next: Node | None = None

    def __repr__(self) -> str:
        return f"Node({self.data})"
```

### Singly Linked List Class

```python
class SinglyLinkedList:
    """Singly linked list with head pointer."""

    def __init__(self) -> None:
        self.head: Node | None = None
        self._size: int = 0

    def __len__(self) -> int:
        return self._size

    def __repr__(self) -> str:
        nodes: list[str] = []
        current = self.head
        while current:
            nodes.append(str(current.data))
            current = current.next
        return " → ".join(nodes) + " → None"
```

## Core Operations

### 1. Insert at Head - O(1)

```python
def insert_head(self, data: int) -> None:
    """Insert a new node at the beginning."""
    new_node = Node(data)
    new_node.next = self.head
    self.head = new_node
    self._size += 1
```

**How it works:**

```
Step 1: Create new node with data = 5
        [5] → None

Step 2: Point new_node.next to current head
        [5] → [10] → [20] → None

Step 3: Update head to point to new node
HEAD → [5] → [10] → [20] → None
```

### 2. Insert at Tail - O(n)

```python
def insert_tail(self, data: int) -> None:
    """Insert a new node at the end."""
    new_node = Node(data)

    if self.head is None:
        self.head = new_node
    else:
        current = self.head
        while current.next:
            current = current.next
        current.next = new_node

    self._size += 1
```

**How it works:**

```
HEAD → [10] → [20] → None

Step 1: Create new node with data = 30
        [30] → None

Step 2: Traverse to last node
        current → [20]

Step 3: Point last node's next to new node
HEAD → [10] → [20] → [30] → None
```

### 3. Insert at Index - O(n)

```python
def insert_at(self, index: int, data: int) -> None:
    """Insert a new node at given index."""
    if index < 0 or index > self._size:
        raise IndexError("Index out of range")

    if index == 0:
        self.insert_head(data)
        return

    new_node = Node(data)
    current = self.head
    for _ in range(index - 1):
        current = current.next  # type: ignore

    new_node.next = current.next  # type: ignore
    current.next = new_node  # type: ignore
    self._size += 1
```

**How it works - Insert 25 at index 2:**

```
HEAD → [10] → [20] → [30] → None

Step 1: Traverse to position 1 (index - 1)
        current → [20]

Step 2: Create new node
        [25] → None

Step 3: Point new_node.next to current.next
        [25] → [30]

Step 4: Point current.next to new_node
HEAD → [10] → [20] → [25] → [30] → None
```

### 4. Delete by Value - O(n)

```python
def delete(self, data: int) -> bool:
    """Delete first occurrence of data. Returns True if deleted."""
    if self.head is None:
        return False

    if self.head.data == data:
        self.head = self.head.next
        self._size -= 1
        return True

    current = self.head
    while current.next:
        if current.next.data == data:
            current.next = current.next.next
            self._size -= 1
            return True
        current = current.next

    return False
```

**How it works - Delete 20:**

```
BEFORE:
HEAD → [10] → [20] → [30] → None

Step 1: Check head (10 != 20)
Step 2: Traverse, find node before target
        current → [10], current.next → [20]

Step 3: Bypass the target node
        current.next = current.next.next
        [10] → [30]

AFTER:
HEAD → [10] → [30] → None
```

### 5. Delete at Index - O(n)

```python
def delete_at(self, index: int) -> int:
    """Delete node at index and return its data."""
    if index < 0 or index >= self._size:
        raise IndexError("Index out of range")

    if index == 0:
        data = self.head.data  # type: ignore
        self.head = self.head.next  # type: ignore
        self._size -= 1
        return data

    current = self.head
    for _ in range(index - 1):
        current = current.next  # type: ignore

    data = current.next.data  # type: ignore
    current.next = current.next.next  # type: ignore
    self._size -= 1
    return data
```

### 6. Search - O(n)

```python
def search(self, data: int) -> int:
    """Return index of first occurrence, or -1 if not found."""
    current = self.head
    index = 0

    while current:
        if current.data == data:
            return index
        current = current.next
        index += 1

    return -1
```

### 7. Get Element - O(n)

```python
def get(self, index: int) -> int:
    """Get data at given index."""
    if index < 0 or index >= self._size:
        raise IndexError("Index out of range")

    current = self.head
    for _ in range(index):
        current = current.next  # type: ignore

    return current.data  # type: ignore
```

### 8. Reverse - O(n)

```python
def reverse(self) -> None:
    """Reverse the linked list in place."""
    prev: Node | None = None
    current = self.head

    while current:
        next_node = current.next
        current.next = prev
        prev = current
        current = next_node

    self.head = prev
```

**How it works:**

```
INITIAL: HEAD → [1] → [2] → [3] → None

Step 1: prev=None, current=[1]
        [1] → None, prev=[1]

Step 2: prev=[1], current=[2]
        [2] → [1], prev=[2]

Step 3: prev=[2], current=[3]
        [3] → [2], prev=[3]

Step 4: current=None
HEAD → [3] → [2] → [1] → None
```

## Complete Implementation

```python
class Node:
    """A single node in a singly linked list."""

    def __init__(self, data: int) -> None:
        self.data: int = data
        self.next: Node | None = None

    def __repr__(self) -> str:
        return f"Node({self.data})"


class SinglyLinkedList:
    """Singly linked list with head pointer."""

    def __init__(self) -> None:
        self.head: Node | None = None
        self._size: int = 0

    def __len__(self) -> int:
        return self._size

    def __repr__(self) -> str:
        nodes: list[str] = []
        current = self.head
        while current:
            nodes.append(str(current.data))
            current = current.next
        return " → ".join(nodes) + " → None"

    def is_empty(self) -> bool:
        return self.head is None

    def insert_head(self, data: int) -> None:
        new_node = Node(data)
        new_node.next = self.head
        self.head = new_node
        self._size += 1

    def insert_tail(self, data: int) -> None:
        new_node = Node(data)
        if self.head is None:
            self.head = new_node
        else:
            current = self.head
            while current.next:
                current = current.next
            current.next = new_node
        self._size += 1

    def insert_at(self, index: int, data: int) -> None:
        if index < 0 or index > self._size:
            raise IndexError("Index out of range")
        if index == 0:
            self.insert_head(data)
            return
        new_node = Node(data)
        current = self.head
        for _ in range(index - 1):
            current = current.next  # type: ignore
        new_node.next = current.next  # type: ignore
        current.next = new_node  # type: ignore
        self._size += 1

    def delete(self, data: int) -> bool:
        if self.head is None:
            return False
        if self.head.data == data:
            self.head = self.head.next
            self._size -= 1
            return True
        current = self.head
        while current.next:
            if current.next.data == data:
                current.next = current.next.next
                self._size -= 1
                return True
            current = current.next
        return False

    def delete_at(self, index: int) -> int:
        if index < 0 or index >= self._size:
            raise IndexError("Index out of range")
        if index == 0:
            data = self.head.data  # type: ignore
            self.head = self.head.next  # type: ignore
            self._size -= 1
            return data
        current = self.head
        for _ in range(index - 1):
            current = current.next  # type: ignore
        data = current.next.data  # type: ignore
        current.next = current.next.next  # type: ignore
        self._size -= 1
        return data

    def search(self, data: int) -> int:
        current = self.head
        index = 0
        while current:
            if current.data == data:
                return index
            current = current.next
            index += 1
        return -1

    def get(self, index: int) -> int:
        if index < 0 or index >= self._size:
            raise IndexError("Index out of range")
        current = self.head
        for _ in range(index):
            current = current.next  # type: ignore
        return current.data  # type: ignore

    def reverse(self) -> None:
        prev: Node | None = None
        current = self.head
        while current:
            next_node = current.next
            current.next = prev
            prev = current
            current = next_node
        self.head = prev

    def to_list(self) -> list[int]:
        result: list[int] = []
        current = self.head
        while current:
            result.append(current.data)
            current = current.next
        return result

    def contains(self, data: int) -> bool:
        return self.search(data) != -1

    def clear(self) -> None:
        self.head = None
        self._size = 0
```

## Edge Cases

| Case | Description | Handling |
|------|-------------|----------|
| Empty list | head is None | Check before operations |
| Single node | head.next is None | Special case for delete |
| Insert at index 0 | Replace head | Use insert_head |
| Delete only node | head becomes None | Set head = None |
| Index out of range | Invalid position | Raise IndexError |
| Value not found | Data doesn't exist | Return False/-1 |

## Time Complexity

| Operation | Time | Space |
|-----------|------|-------|
| Insert head | O(1) | O(1) |
| Insert tail | O(n) | O(1) |
| Insert at index | O(n) | O(1) |
| Delete head | O(1) | O(1) |
| Delete by value | O(n) | O(1) |
| Delete at index | O(n) | O(1) |
| Search | O(n) | O(1) |
| Get | O(n) | O(1) |
| Reverse | O(n) | O(1) |
| Length | O(1) | O(1) |

## Usage Example

```python
def main() -> None:
    sll = SinglyLinkedList()

    # Insert elements
    sll.insert_tail(10)
    sll.insert_tail(20)
    sll.insert_tail(30)
    sll.insert_head(5)

    print(f"List: {sll}")
    print(f"Length: {len(sll)}")

    # Search
    index = sll.search(20)
    print(f"Index of 20: {index}")

    # Get element
    value = sll.get(2)
    print(f"Element at index 2: {value}")

    # Delete
    sll.delete(20)
    print(f"After deleting 20: {sll}")

    # Reverse
    sll.reverse()
    print(f"After reverse: {sll}")

    # Convert to list
    print(f"As Python list: {sll.to_list()}")


if __name__ == "__main__":
    main()
```

## Testing

```python
def test_singly_linked_list() -> None:
    sll = SinglyLinkedList()

    # Test empty list
    assert len(sll) == 0
    assert sll.is_empty()
    assert sll.to_list() == []

    # Test insertions
    sll.insert_tail(10)
    sll.insert_tail(20)
    sll.insert_head(5)
    assert sll.to_list() == [5, 10, 20]
    assert len(sll) == 3

    # Test insert at index
    sll.insert_at(1, 7)
    assert sll.to_list() == [5, 7, 10, 20]

    # Test search
    assert sll.search(10) == 2
    assert sll.search(99) == -1

    # Test get
    assert sll.get(0) == 5
    assert sll.get(3) == 20

    # Test delete
    assert sll.delete(7) is True
    assert sll.to_list() == [5, 10, 20]
    assert sll.delete(99) is False

    # Test reverse
    sll.reverse()
    assert sll.to_list() == [20, 10, 5]

    print("All tests passed!")
```

## Common Mistakes

1. **Losing reference to next node** - Always save `next` before modifying pointers
2. **Not handling empty list** - Check `head is None` before accessing data
3. **Off-by-one in traversal** - Loop `range(index - 1)`, not `range(index)`
4. **Forgetting to update size** - Increment/decrement `_size` on every change
5. **Dangling pointer** - Set removed node's next to None (Python GC handles this)

## Next Steps

- [Doubly Linked List](./Doubly.md) - Add bidirectional navigation
- [Circular Linked List](./Circular.md) - Create circular structure
- [Problems](./Problems.md) - Practice with real problems

---

[Back to Top](#)

---

[Back to Index](../README.md) | [Previous](./README.md) | [Next](./Doubly.md)
