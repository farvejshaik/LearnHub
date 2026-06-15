# Circular Linked List

> Create circular data structures where the last node connects back to the first.

**Phase:** 2 - Linear Structures | **Time:** 1h

[Back to Index](../README.md) | [Previous](./Doubly.md) | [Next](./Problems.md)

---

## What is a Circular Linked List?

A circular linked list is a variation where the last node points back to the first node (head), forming a circle. There is no None at the end.

### Types

| Type | Description | Pointers |
|------|-------------|----------|
| Circular Singly | Last → First | next only |
| Circular Doubly | Last ↔ First | next + prev |

## ASCII Diagrams

### Circular Singly - Empty

```
HEAD ──► None
```

### Circular Singly - 3 Nodes

```
HEAD
  │
  ▼
┌──────┐    ┌──────┐    ┌──────┐
│  10  │───►│  20  │───►│  30  │
└──────┘    └──────┘    └──────┘
  ▲                          │
  └──────────────────────────┘
         (wraps around)
```

### Circular Doubly - 3 Nodes

```
HEAD ◄──────────────────────────────────────┐
  │                                         │
  ▼                                         │
┌────────┬──────┬────────┐   ┌────────┬──────┬────────┐
│  ◄──   │  10  │  ──►  │──►│  ◄──   │  20  │  ──►  │
└────────┴──────┴────────┘   └────────┴──────┴────────┘
                                                       │
┌────────┬──────┬────────┐                             │
│  ◄──   │  30  │  ──►  │─────────────────────────────┘
└────────┴──────┴────────┘
```

### Insert After Node in Circular Singly

```
BEFORE:
HEAD → [10] → [20] → [30] ─┐
  └──────────────────────────┘

NEW NODE: [15]

AFTER:
HEAD → [10] → [15] → [20] → [30] ─┐
  └─────────────────────────────────┘
```

## Python Implementation

### Circular Singly Linked List

```python
class Node:
    """A node in a circular singly linked list."""

    def __init__(self, data: int) -> None:
        self.data: int = data
        self.next: Node | None = None

    def __repr__(self) -> str:
        return f"Node({self.data})"


class CircularSinglyLinkedList:
    """Circular singly linked list."""

    def __init__(self) -> None:
        self.head: Node | None = None
        self._size: int = 0

    def __len__(self) -> int:
        return self._size

    def __repr__(self) -> str:
        if self.head is None:
            return "Empty Circle"

        nodes: list[str] = []
        current = self.head
        while True:
            nodes.append(str(current.data))
            current = current.next  # type: ignore
            if current == self.head:
                break

        return " → ".join(nodes) + " → (back to head)"

    def is_empty(self) -> bool:
        return self.head is None

    def insert_head(self, data: int) -> None:
        """Insert a new node at the beginning."""
        new_node = Node(data)

        if self.head is None:
            new_node.next = new_node  # Points to itself
            self.head = new_node
        else:
            new_node.next = self.head
            # Find tail to update its next
            tail = self._get_tail()
            tail.next = new_node
            self.head = new_node

        self._size += 1

    def insert_tail(self, data: int) -> None:
        """Insert a new node at the end."""
        new_node = Node(data)

        if self.head is None:
            new_node.next = new_node
            self.head = new_node
        else:
            tail = self._get_tail()
            tail.next = new_node
            new_node.next = self.head

        self._size += 1

    def insert_after(self, target_data: int, data: int) -> bool:
        """Insert new node after first occurrence of target_data."""
        if self.head is None:
            return False

        current = self.head
        while True:
            if current.data == target_data:
                new_node = Node(data)
                new_node.next = current.next
                current.next = new_node
                self._size += 1
                return True
            current = current.next  # type: ignore
            if current == self.head:
                break

        return False

    def delete(self, data: int) -> bool:
        """Delete first occurrence of data."""
        if self.head is None:
            return False

        # Special case: delete head
        if self.head.data == data:
            if self._size == 1:
                self.head = None
            else:
                tail = self._get_tail()
                tail.next = self.head.next
                self.head = self.head.next
            self._size -= 1
            return True

        current = self.head
        while True:
            if current.next and current.next.data == data:
                current.next = current.next.next
                self._size -= 1
                return True
            current = current.next  # type: ignore
            if current == self.head:
                break

        return False

    def search(self, data: int) -> bool:
        """Check if data exists in the list."""
        if self.head is None:
            return False

        current = self.head
        while True:
            if current.data == data:
                return True
            current = current.next  # type: ignore
            if current == self.head:
                break

        return False

    def traverse(self, max_nodes: int = 100) -> list[int]:
        """Traverse the circular list safely (with max limit)."""
        if self.head is None:
            return []

        result: list[int] = []
        current = self.head
        count = 0

        while count < max_nodes:
            result.append(current.data)
            current = current.next  # type: ignore
            count += 1
            if current == self.head:
                break

        return result

    def _get_tail(self) -> Node:
        """Get the tail node (node before head)."""
        if self.head is None:
            raise IndexError("List is empty")

        current = self.head
        while current.next != self.head:  # type: ignore
            current = current.next  # type: ignore

        return current

    def to_list(self) -> list[int]:
        return self.traverse()

    def clear(self) -> None:
        self.head = None
        self._size = 0
```

### Circular Doubly Linked List

```python
class DoublyNode:
    """A node in a circular doubly linked list."""

    def __init__(self, data: int) -> None:
        self.data: int = data
        self.prev: DoublyNode | None = None
        self.next: DoublyNode | None = None

    def __repr__(self) -> str:
        return f"DoublyNode({self.data})"


class CircularDoublyLinkedList:
    """Circular doubly linked list."""

    def __init__(self) -> None:
        self.head: DoublyNode | None = None
        self._size: int = 0

    def __len__(self) -> int:
        return self._size

    def __repr__(self) -> str:
        if self.head is None:
            return "Empty Circle"

        nodes: list[str] = []
        current = self.head
        while True:
            nodes.append(str(current.data))
            current = current.next  # type: ignore
            if current == self.head:
                break

        return "None ↔ " + " ↔ ".join(nodes) + " ↔ None"

    def is_empty(self) -> bool:
        return self.head is None

    def insert_head(self, data: int) -> None:
        """Insert a new node at the beginning."""
        new_node = DoublyNode(data)

        if self.head is None:
            new_node.next = new_node
            new_node.prev = new_node
            self.head = new_node
        else:
            tail = self.head.prev  # type: ignore

            new_node.next = self.head
            new_node.prev = tail

            self.head.prev = new_node  # type: ignore
            tail.next = new_node  # type: ignore

            self.head = new_node

        self._size += 1

    def insert_tail(self, data: int) -> None:
        """Insert a new node at the end."""
        new_node = DoublyNode(data)

        if self.head is None:
            new_node.next = new_node
            new_node.prev = new_node
            self.head = new_node
        else:
            tail = self.head.prev  # type: ignore

            new_node.next = self.head
            new_node.prev = tail

            tail.next = new_node  # type: ignore
            self.head.prev = new_node  # type: ignore

        self._size += 1

    def delete(self, data: int) -> bool:
        """Delete first occurrence of data."""
        if self.head is None:
            return False

        current = self.head
        while True:
            if current.data == data:
                if self._size == 1:
                    self.head = None
                else:
                    current.prev.next = current.next  # type: ignore
                    current.next.prev = current.prev  # type: ignore
                    if current == self.head:
                        self.head = current.next
                self._size -= 1
                return True
            current = current.next  # type: ignore
            if current == self.head:
                break

        return False

    def search(self, data: int) -> bool:
        """Check if data exists in the list."""
        if self.head is None:
            return False

        current = self.head
        while True:
            if current.data == data:
                return True
            current = current.next  # type: ignore
            if current == self.head:
                break

        return False

    def traverse_forward(self, max_nodes: int = 100) -> list[int]:
        """Traverse forward safely."""
        if self.head is None:
            return []

        result: list[int] = []
        current = self.head
        count = 0

        while count < max_nodes:
            result.append(current.data)
            current = current.next  # type: ignore
            count += 1
            if current == self.head:
                break

        return result

    def traverse_backward(self, max_nodes: int = 100) -> list[int]:
        """Traverse backward safely."""
        if self.head is None:
            return []

        result: list[int] = []
        current = self.head.prev  # type: ignore
        count = 0

        while count < max_nodes:
            result.append(current.data)  # type: ignore
            current = current.prev  # type: ignore
            count += 1
            if current == self.head.prev:  # type: ignore
                break

        return result

    def to_list(self) -> list[int]:
        return self.traverse_forward()

    def clear(self) -> None:
        self.head = None
        self._size = 0
```

## Key Differences from Non-Circular

| Aspect | Non-Circular | Circular |
|--------|--------------|----------|
| End marker | None | Points to head |
| Traversal | while current | while current != head |
| Infinite loop risk | No | Yes if not careful |
| Find tail | O(n) | O(n) but head.prev in doubly |
| Insert at head | Simple | Update tail.next |

## Edge Cases

| Case | Description | Handling |
|------|-------------|----------|
| Empty list | head is None | Check before operations |
| Single node | node.next == node | Special case in delete |
| Delete head | Update tail.next | Use _get_tail or prev |
| Infinite traversal | Missing termination | Always track head reference |
| Split list | Break the circle | Set tail.next = None |

## Time Complexity

| Operation | Singly Circular | Doubly Circular |
|-----------|-----------------|-----------------|
| Insert head | O(1)* | O(1) |
| Insert tail | O(1)* | O(1) |
| Insert after | O(n) | O(n) |
| Delete | O(n) | O(n) |
| Search | O(n) | O(n) |
| Traverse | O(n) | O(n) |

*O(1) if tail pointer maintained

## Usage Example

```python
def main() -> None:
    csll = CircularSinglyLinkedList()

    # Insert elements
    csll.insert_tail(10)
    csll.insert_tail(20)
    csll.insert_tail(30)
    csll.insert_head(5)

    print(f"List: {csll}")
    print(f"Values: {csll.to_list()}")

    # Insert after
    csll.insert_after(10, 15)
    print(f"After inserting 15 after 10: {csll.to_list()}")

    # Search
    print(f"Contains 20: {csll.search(20)}")
    print(f"Contains 99: {csll.search(99)}")

    # Delete
    csll.delete(20)
    print(f"After deleting 20: {csll.to_list()}")

    # Test circular doubly
    cdll = CircularDoublyLinkedList()
    cdll.insert_tail(10)
    cdll.insert_tail(20)
    cdll.insert_tail(30)

    print(f"\nDoubly List: {cdll}")
    print(f"Forward:  {cdll.traverse_forward()}")
    print(f"Backward: {cdll.traverse_backward()}")


if __name__ == "__main__":
    main()
```

## Use Cases

- **Round-robin scheduling** - Process rotation in OS
- **Circular buffer** - Fixed-size queue implementation
- **Music playlist repeat** - Continuous loop playback
- **Josephus problem** - Elimination game
- **Multiplayer games** - Turn rotation

## Testing

```python
def test_circular_singly() -> None:
    csll = CircularSinglyLinkedList()

    assert len(csll) == 0
    assert csll.is_empty()

    csll.insert_tail(10)
    csll.insert_tail(20)
    csll.insert_head(5)
    assert csll.to_list() == [5, 10, 20]

    assert csll.search(10) is True
    assert csll.search(99) is False

    csll.delete(10)
    assert csll.to_list() == [5, 20]

    csll.insert_after(5, 7)
    assert csll.to_list() == [5, 7, 20]

    print("Circular Singly tests passed!")


def test_circular_doubly() -> None:
    cdll = CircularDoublyLinkedList()

    assert len(cdll) == 0
    assert cdll.is_empty()

    cdll.insert_tail(10)
    cdll.insert_tail(20)
    cdll.insert_head(5)
    assert cdll.to_list() == [5, 10, 20]

    assert cdll.traverse_forward() == [5, 10, 20]
    assert cdll.traverse_backward() == [20, 10, 5]

    cdll.delete(10)
    assert cdll.to_list() == [5, 20]

    print("Circular Doubly tests passed!")
```

## Common Mistakes

1. **Infinite loops** - Always terminate traversal with head check
2. **Breaking the circle** - Save tail reference before modifying
3. **Losing head** - When deleting only node, set head = None
4. **Not updating tail** - When inserting at head, update tail.next
5. **Forgetting prev in doubly** - Update both directions

## Next Steps

- [Problems](./Problems.md) - Practice with real problems

---

[Back to Top](#)

---

[Back to Index](../README.md) | [Previous](./Doubly.md) | [Next](./Problems.md)
