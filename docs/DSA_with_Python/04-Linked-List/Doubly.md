# Doubly Linked List

> Add bidirectional navigation to linked structures with prev and next pointers.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./Singly.md) | [Next](./Circular.md)

---

## What is a Doubly Linked List?

A doubly linked list extends singly linked lists by adding a **prev** pointer to each node. This allows traversal in both directions.

### Comparison

| Feature | Singly | Doubly |
|---------|--------|--------|
| Pointer(s) | next | next + prev |
| Traversal | Forward only | Forward + Backward |
| Memory | Less | More (extra pointer) |
| Delete at end | O(n) | O(1) with tail |
| Insert before | O(n) | O(1) with reference |

## Node Structure

```
+------+------+
| Data | Next |──────► ...
+------+------+
    │
    └─────── prev
```

### ASCII Diagram - Doubly Linked Node

```
         ┌────────────────────────────────────┐
         │                                    │
         ▼                                    │
    ┌────┴─────┐     ┌───────┐     ┌────────┴─┐
    │   prev   │     │  data │     │   next   │
    └──────────┘     └───────┘     └──────────┘
```

### ASCII Diagram - Empty Doubly Linked List

```
HEAD ──► None
TAIL ──► None
```

### ASCII Diagram - List with 3 Nodes

```
HEAD                                                      TAIL
  │                                                        │
  ▼                                                        ▼
┌────────┬──────┬────────┐   ┌────────┬──────┬────────┐   ┌────────┬──────┬────────┐
│  None  │  10  │  ────► │──►│ ◄──── │  20  │  ────► │──►│ ◄──── │  30  │  None  │
└────────┴──────┴────────┘   └────────┴──────┴────────┘   └────────┴──────┴────────┘
```

### ASCII Diagram - Insert at Head

```
BEFORE:
HEAD → [10] ←→ [20] ←→ [30] ← TAIL

NEW NODE: [5]

AFTER:
HEAD → [5] ←→ [10] ←→ [20] ←→ [30] ← TAIL
```

### ASCII Diagram - Delete Middle Node

```
BEFORE:
HEAD → [10] ←→ [20] ←→ [30] ← TAIL

AFTER (delete 20):
HEAD → [10] ←→ [30] ← TAIL

BOTH POINTERS UPDATED:
  [10].next → [30]
  [30].prev → [10]
```

## Python Implementation

### Node Class

```python
class DoublyNode:
    """A node in a doubly linked list."""

    def __init__(self, data: int) -> None:
        self.data: int = data
        self.prev: DoublyNode | None = None
        self.next: DoublyNode | None = None

    def __repr__(self) -> str:
        return f"DoublyNode({self.data})"
```

### Doubly Linked List Class

```python
class DoublyLinkedList:
    """Doubly linked list with head and tail pointers."""

    def __init__(self) -> None:
        self.head: DoublyNode | None = None
        self.tail: DoublyNode | None = None
        self._size: int = 0

    def __len__(self) -> int:
        return self._size

    def __repr__(self) -> str:
        nodes: list[str] = []
        current = self.head
        while current:
            nodes.append(str(current.data))
            current = current.next
        return "None ↔ " + " ↔ ".join(nodes) + " ↔ None"
```

## Core Operations

### 1. Insert at Head - O(1)

```python
def insert_head(self, data: int) -> None:
    """Insert a new node at the beginning."""
    new_node = DoublyNode(data)

    if self.head is None:
        self.head = new_node
        self.tail = new_node
    else:
        new_node.next = self.head
        self.head.prev = new_node
        self.head = new_node

    self._size += 1
```

**Step-by-step:**

```
Step 1: Create [5], prev=None, next=None

Step 2: If list empty:
        HEAD → [5] ← TAIL

Step 3: If list has elements:
        [5].next → [10]
        [10].prev → [5]
        HEAD → [5]
```

### 2. Insert at Tail - O(1)

```python
def insert_tail(self, data: int) -> None:
    """Insert a new node at the end."""
    new_node = DoublyNode(data)

    if self.tail is None:
        self.head = new_node
        self.tail = new_node
    else:
        new_node.prev = self.tail
        self.tail.next = new_node
        self.tail = new_node

    self._size += 1
```

**Step-by-step:**

```
Step 1: Create [30], prev=None, next=None

Step 2: If list empty:
        HEAD → [30] ← TAIL

Step 3: If list has elements:
        [30].prev → [20]
        [20].next → [30]
        TAIL → [30]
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

    if index == self._size:
        self.insert_tail(data)
        return

    new_node = DoublyNode(data)
    current = self._head_at_index(index)

    new_node.prev = current.prev  # type: ignore
    new_node.next = current
    current.prev.next = new_node  # type: ignore
    current.prev = new_node

    self._size += 1
```

### 4. Delete by Value - O(n)

```python
def delete(self, data: int) -> bool:
    """Delete first occurrence of data."""
    current = self.head

    while current:
        if current.data == data:
            self._unlink_node(current)
            return True
        current = current.next

    return False

def _unlink_node(self, node: DoublyNode) -> None:
    """Unlink a node from the list."""
    if node.prev:
        node.prev.next = node.next
    else:
        self.head = node.next

    if node.next:
        node.next.prev = node.prev
    else:
        self.tail = node.prev

    self._size -= 1
```

**How _unlink_node works:**

```
BEFORE:
  ... ←→ [A] ←→ [TARGET] ←→ [B] ←→ ...

UNLINKING [TARGET]:
  [A].next = [B]     (skip target forward)
  [B].prev = [A]     (skip target backward)

AFTER:
  ... ←→ [A] ←→ [B] ←→ ...
```

### 5. Delete at Index - O(n)

```python
def delete_at(self, index: int) -> int:
    """Delete node at index and return its data."""
    if index < 0 or index >= self._size:
        raise IndexError("Index out of range")

    current = self._head_at_index(index)
    data = current.data  # type: ignore
    self._unlink_node(current)  # type: ignore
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

### 7. Reverse - O(n)

```python
def reverse(self) -> None:
    """Reverse the doubly linked list in place."""
    current = self.head

    while current:
        # Swap prev and next
        current.prev, current.next = current.next, current.prev

        # Move to next (which is now prev after swap)
        current = current.prev  # type: ignore

    # Swap head and tail
    self.head, self.tail = self.tail, self.head
```

### 8. Traverse Backward - O(n)

```python
def traverse_backward(self) -> list[int]:
    """Return list of values from tail to head."""
    result: list[int] = []
    current = self.tail

    while current:
        result.append(current.data)
        current = current.prev

    return result
```

## Complete Implementation

```python
class DoublyNode:
    """A node in a doubly linked list."""

    def __init__(self, data: int) -> None:
        self.data: int = data
        self.prev: DoublyNode | None = None
        self.next: DoublyNode | None = None

    def __repr__(self) -> str:
        return f"DoublyNode({self.data})"


class DoublyLinkedList:
    """Doubly linked list with head and tail pointers."""

    def __init__(self) -> None:
        self.head: DoublyNode | None = None
        self.tail: DoublyNode | None = None
        self._size: int = 0

    def __len__(self) -> int:
        return self._size

    def __repr__(self) -> str:
        nodes: list[str] = []
        current = self.head
        while current:
            nodes.append(str(current.data))
            current = current.next
        return "None ↔ " + " ↔ ".join(nodes) + " ↔ None"

    def _head_at_index(self, index: int) -> DoublyNode:
        """Get node at index."""
        if index < 0 or index >= self._size:
            raise IndexError("Index out of range")

        if index < self._size // 2:
            current = self.head
            for _ in range(index):
                current = current.next  # type: ignore
        else:
            current = self.tail
            for _ in range(self._size - 1 - index):
                current = current.prev  # type: ignore

        return current  # type: ignore

    def _unlink_node(self, node: DoublyNode) -> None:
        """Unlink a node from the list."""
        if node.prev:
            node.prev.next = node.next
        else:
            self.head = node.next

        if node.next:
            node.next.prev = node.prev
        else:
            self.tail = node.prev

        self._size -= 1

    def is_empty(self) -> bool:
        return self.head is None

    def insert_head(self, data: int) -> None:
        new_node = DoublyNode(data)
        if self.head is None:
            self.head = new_node
            self.tail = new_node
        else:
            new_node.next = self.head
            self.head.prev = new_node
            self.head = new_node
        self._size += 1

    def insert_tail(self, data: int) -> None:
        new_node = DoublyNode(data)
        if self.tail is None:
            self.head = new_node
            self.tail = new_node
        else:
            new_node.prev = self.tail
            self.tail.next = new_node
            self.tail = new_node
        self._size += 1

    def insert_at(self, index: int, data: int) -> None:
        if index < 0 or index > self._size:
            raise IndexError("Index out of range")
        if index == 0:
            self.insert_head(data)
            return
        if index == self._size:
            self.insert_tail(data)
            return

        new_node = DoublyNode(data)
        current = self._head_at_index(index)

        new_node.prev = current.prev
        new_node.next = current
        current.prev.next = new_node  # type: ignore
        current.prev = new_node
        self._size += 1

    def delete(self, data: int) -> bool:
        current = self.head
        while current:
            if current.data == data:
                self._unlink_node(current)
                return True
            current = current.next
        return False

    def delete_at(self, index: int) -> int:
        if index < 0 or index >= self._size:
            raise IndexError("Index out of range")
        current = self._head_at_index(index)
        data = current.data
        self._unlink_node(current)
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
        return self._head_at_index(index).data  # type: ignore

    def reverse(self) -> None:
        current = self.head
        while current:
            current.prev, current.next = current.next, current.prev
            current = current.prev  # type: ignore
        self.head, self.tail = self.tail, self.head

    def traverse_forward(self) -> list[int]:
        result: list[int] = []
        current = self.head
        while current:
            result.append(current.data)
            current = current.next
        return result

    def traverse_backward(self) -> list[int]:
        result: list[int] = []
        current = self.tail
        while current:
            result.append(current.data)
            current = current.prev
        return result

    def to_list(self) -> list[int]:
        return self.traverse_forward()

    def contains(self, data: int) -> bool:
        return self.search(data) != -1

    def clear(self) -> None:
        self.head = None
        self.tail = None
        self._size = 0
```

## Advantages Over Singly Linked List

| Advantage | Explanation |
|-----------|-------------|
| Bidirectional traversal | Can move forward and backward |
| Delete from tail | O(1) with tail pointer |
| Insert before node | O(1) if node reference available |
| No need for predecessor | prev pointer provides direct access |
| Better for LRU caches | Easy to move nodes to front/back |

## Edge Cases

| Case | Description | Handling |
|------|-------------|----------|
| Empty list | head and tail are None | Check both pointers |
| Single node | head == tail | Special handling in delete |
| Delete head | Update head, head.prev = None | Check in _unlink_node |
| Delete tail | Update tail, tail.next = None | Check in _unlink_node |
| Insert at 0 | Use insert_head | Check index == 0 |
| Insert at end | Use insert_tail | Check index == size |

## Time Complexity

| Operation | Time | Space |
|-----------|------|-------|
| Insert head | O(1) | O(1) |
| Insert tail | O(1) | O(1) |
| Insert at index | O(n) | O(1) |
| Delete head | O(1) | O(1) |
| Delete tail | O(1) | O(1) |
| Delete by value | O(n) | O(1) |
| Delete at index | O(n) | O(1) |
| Search | O(n) | O(1) |
| Get | O(n)* | O(1) |
| Reverse | O(n) | O(1) |

*O(n/2) with optimized traversal from nearest end

## Usage Example

```python
def main() -> None:
    dll = DoublyLinkedList()

    # Insert elements
    dll.insert_tail(10)
    dll.insert_tail(20)
    dll.insert_tail(30)
    dll.insert_head(5)

    print(f"List: {dll}")
    print(f"Forward:  {dll.traverse_forward()}")
    print(f"Backward: {dll.traverse_backward()}")

    # Search
    index = dll.search(20)
    print(f"Index of 20: {index}")

    # Delete
    dll.delete(20)
    print(f"After deleting 20: {dll}")

    # Reverse
    dll.reverse()
    print(f"After reverse: {dll}")

    print(f"As Python list: {dll.to_list()}")


if __name__ == "__main__":
    main()
```

## Testing

```python
def test_doubly_linked_list() -> None:
    dll = DoublyLinkedList()

    # Test empty list
    assert len(dll) == 0
    assert dll.is_empty()

    # Test insertions
    dll.insert_tail(10)
    dll.insert_tail(20)
    dll.insert_head(5)
    assert dll.to_list() == [5, 10, 20]

    # Test bidirectional traversal
    assert dll.traverse_forward() == [5, 10, 20]
    assert dll.traverse_backward() == [20, 10, 5]

    # Test insert at index
    dll.insert_at(1, 7)
    assert dll.to_list() == [5, 7, 10, 20]

    # Test search
    assert dll.search(10) == 2
    assert dll.search(99) == -1

    # Test delete
    assert dll.delete(7) is True
    assert dll.to_list() == [5, 10, 20]

    # Test reverse
    dll.reverse()
    assert dll.to_list() == [20, 10, 5]
    assert dll.traverse_forward() == [20, 10, 5]
    assert dll.traverse_backward() == [5, 10, 20]

    print("All tests passed!")
```

## Common Mistakes

1. **Forgetting to update prev pointers** - Always update both next AND prev
2. **Losing tail reference** - Check if modifying tail node
3. **Breaking chain** - Save references before unlinking
4. **Not handling empty list** - Check head/tail for None
5. **Bidirectional sync** - When reversing, swap both pointers

## Use Cases

- **LRU Cache** - Move accessed items to front
- **Browser History** - Back/forward navigation
- **Music Playlist** - Previous/next song
- **Text Editor** - Cursor movement, undo/redo
- **Implementation of Deque** - Double-ended queue

## Next Steps

- [Circular Linked List](./Circular.md) - Create circular structure
- [Problems](./Problems.md) - Practice with real problems

---

[Back to Top](#)

---

[Back to Index](../README.md) | [Previous](./Singly.md) | [Next](./Circular.md)
