# Linked List Problems

> Practice linked list problems from Easy to Hard with detailed solutions.

**Phase:** 2 - Linear Structures | **Time:** 1.5h

[Back to Index](../README.md) | [Previous](./Circular.md) | [Next](../05-Stack/README.md)

---

## Problem Index

| Difficulty | Problem | Key Technique |
|------------|---------|---------------|
| Easy | [Reverse Linked List](#1-reverse-linked-list) | Iterative/Recursive pointers |
| Easy | [Merge Two Sorted Lists](#2-merge-two-sorted-lists) | Dummy node, comparison |
| Easy | [Middle of Linked List](#3-middle-of-linked-list) | Slow/fast pointers |
| Medium | [Linked List Cycle](#4-linked-list-cycle) | Floyd's algorithm |
| Medium | [Remove Nth Node From End](#5-remove-nth-node-from-end) | Two pointers gap |
| Medium | [Add Two Numbers](#6-add-two-numbers) | Carry propagation |
| Medium | [Swap Nodes in Pairs](#7-swap-nodes-in-pairs) | Pointer manipulation |
| Hard | [Merge k Sorted Lists](#8-merge-k-sorted-lists) | Min-heap / divide & conquer |
| Hard | [Reverse Nodes in k-Group](#9-reverse-nodes-in-k-group) | Segment reversal |

---

## Node Definition

All problems use this node class:

```python
class ListNode:
    """Definition for singly-linked list node."""

    def __init__(self, val: int = 0, next_node: ListNode | None = None) -> None:
        self.val: int = val
        self.next: ListNode | None = next_node

    def __repr__(self) -> str:
        return f"ListNode({self.val})"
```

---

## Easy Problems

### 1. Reverse Linked List

**Problem:** Reverse a singly linked list.

**Example:**
```
Input:  1 → 2 → 3 → 4 → 5 → None
Output: 5 → 4 → 3 → 2 → 1 → None
```

**Solution - Iterative:**

```python
def reverse_list(head: ListNode | None) -> ListNode | None:
    """Reverse linked list iteratively."""
    prev: ListNode | None = None
    current = head

    while current:
        next_node = current.next
        current.next = prev
        prev = current
        current = next_node

    return prev
```

**Step-by-step:**

```
INITIAL: 1 → 2 → 3 → None

Step 1: prev=None, current=1
        1 → None, prev=1

Step 2: prev=1, current=2
        2 → 1, prev=2

Step 3: prev=2, current=3
        3 → 2, prev=3

Step 4: current=None
RESULT: 3 → 2 → 1 → None
```

**Solution - Recursive:**

```python
def reverse_list_recursive(head: ListNode | None) -> ListNode | None:
    """Reverse linked list recursively."""
    if head is None or head.next is None:
        return head

    new_head = reverse_list_recursive(head.next)
    head.next.next = head
    head.next = None

    return new_head
```

**Time:** O(n) | **Space:** O(1) iterative, O(n) recursive

---

### 2. Merge Two Sorted Lists

**Problem:** Merge two sorted linked lists into one sorted list.

**Example:**
```
Input:  list1: 1 → 2 → 4
        list2: 1 → 3 → 4
Output: 1 → 1 → 2 → 3 → 4 → 4
```

**Solution:**

```python
def merge_two_lists(
    list1: ListNode | None, list2: ListNode | None
) -> ListNode | None:
    """Merge two sorted linked lists."""
    dummy = ListNode(0)
    current = dummy

    while list1 and list2:
        if list1.val <= list2.val:
            current.next = list1
            list1 = list1.next
        else:
            current.next = list2
            list2 = list2.next
        current = current.next

    current.next = list1 or list2
    return dummy.next
```

**How it works:**

```
list1: 1 → 2 → 4
list2: 1 → 3 → 4

Step 1: Compare 1 vs 1 (take list1)
        merged: 1

Step 2: Compare 2 vs 1 (take list2)
        merged: 1 → 1

Step 3: Compare 2 vs 3 (take list1)
        merged: 1 → 1 → 2

Step 4: Compare 4 vs 3 (take list2)
        merged: 1 → 1 → 2 → 3

Step 5: list1 has 4, append
        merged: 1 → 1 → 2 → 3 → 4 → 4
```

**Time:** O(n + m) | **Space:** O(1)

---

### 3. Middle of Linked List

**Problem:** Find the middle node (second middle if even length).

**Example:**
```
Input:  1 → 2 → 3 → 4 → 5
Output: Node with value 3

Input:  1 → 2 → 3 → 4 → 5 → 6
Output: Node with value 4
```

**Solution - Slow/Fast Pointers:**

```python
def middle_node(head: ListNode | None) -> ListNode | None:
    """Find middle node using two pointers."""
    slow = head
    fast = head

    while fast and fast.next:
        slow = slow.next  # type: ignore
        fast = fast.next.next

    return slow
```

**How it works:**

```
1 → 2 → 3 → 4 → 5

Step 1: slow=1, fast=1
Step 2: slow=2, fast=3
Step 3: slow=3, fast=5 (fast.next=None, stop)

Result: slow=3 (middle)
```

**Time:** O(n) | **Space:** O(1)

---

## Medium Problems

### 4. Linked List Cycle

**Problem:** Detect if a linked list has a cycle.

**Example:**
```
Input:  3 → 2 → 0 → -4
              ↑         │
              └─────────┘
Output: True (cycle exists at node 2)
```

**Solution - Floyd's Tortoise and Hare:**

```python
def has_cycle(head: ListNode | None) -> bool:
    """Detect cycle using Floyd's algorithm."""
    slow = head
    fast = head

    while fast and fast.next:
        slow = slow.next  # type: ignore
        fast = fast.next.next

        if slow == fast:
            return True

    return False
```

**How it works:**

```
No cycle: fast reaches None

Cycle:    fast eventually catches slow

   1 → 2 → 3 → 4
       ↑         │
       └─────────┘

slow: 1 → 2 → 3 → 4 → 2 → 3 ...
fast: 1 → 3 → 2 → 4 → 3 → 2 ...

They meet at node 3!
```

**Solution - Find Cycle Start:**

```python
def detect_cycle_start(head: ListNode | None) -> ListNode | None:
    """Find the node where cycle begins."""
    slow = head
    fast = head

    # First, detect if cycle exists
    while fast and fast.next:
        slow = slow.next  # type: ignore
        fast = fast.next.next

        if slow == fast:
            # Find start of cycle
            slow = head
            while slow != fast:
                slow = slow.next  # type: ignore
                fast = fast.next  # type: ignore
            return slow

    return None
```

**Time:** O(n) | **Space:** O(1)

---

### 5. Remove Nth Node From End

**Problem:** Remove the nth node from the end and return head.

**Example:**
```
Input:  1 → 2 → 3 → 4 → 5, n = 2
Output: 1 → 2 → 3 → 5
```

**Solution - Two Pointers with Gap:**

```python
def remove_nth_from_end(head: ListNode | None, n: int) -> ListNode | None:
    """Remove nth node from end using two pointers."""
    dummy = ListNode(0, head)
    fast = dummy
    slow = dummy

    # Move fast n+1 steps ahead
    for _ in range(n + 1):
        fast = fast.next  # type: ignore

    # Move both until fast reaches end
    while fast:
        fast = fast.next  # type: ignore
        slow = slow.next  # type: ignore

    # Remove the nth node
    slow.next = slow.next.next  # type: ignore

    return dummy.next
```

**How it works:**

```
List: 1 → 2 → 3 → 4 → 5, n = 2

Step 1: Move fast 3 steps (n+1)
        fast: 1 → 2 → 3 → 4
        slow: dummy(0)

Step 2: Move both until fast=None
        fast: 4 → 5 → None
        slow: 0 → 1 → 2 → 3

Step 3: Remove slow.next (4)
        Result: 1 → 2 → 3 → 5
```

**Time:** O(L) | **Space:** O(1)

---

### 6. Add Two Numbers

**Problem:** Add two numbers represented as reversed linked lists.

**Example:**
```
Input:  l1 = 2 → 4 → 3 (represents 342)
        l2 = 5 → 6 → 4 (represents 465)
Output: 7 → 0 → 8 (represents 807)
```

**Solution:**

```python
def add_two_numbers(
    l1: ListNode | None, l2: ListNode | None
) -> ListNode | None:
    """Add two numbers represented by linked lists."""
    dummy = ListNode(0)
    current = dummy
    carry = 0

    while l1 or l2 or carry:
        val1 = l1.val if l1 else 0
        val2 = l2.val if l2 else 0

        total = val1 + val2 + carry
        carry = total // 10
        current.next = ListNode(total % 10)

        current = current.next
        l1 = l1.next if l1 else None
        l2 = l2.next if l2 else None

    return dummy.next
```

**How it works:**

```
  342
+ 465
-----
  807

Step 1: 2 + 5 = 7, carry = 0
        Result: 7

Step 2: 4 + 6 = 10, carry = 1
        Result: 7 → 0

Step 3: 3 + 4 + 1 = 8, carry = 0
        Result: 7 → 0 → 8
```

**Time:** O(max(m, n)) | **Space:** O(max(m, n))

---

### 7. Swap Nodes in Pairs

**Problem:** Swap every two adjacent nodes.

**Example:**
```
Input:  1 → 2 → 3 → 4
Output: 2 → 1 → 4 → 3
```

**Solution - Iterative:**

```python
def swap_pairs(head: ListNode | None) -> ListNode | None:
    """Swap nodes in pairs iteratively."""
    dummy = ListNode(0, head)
    prev = dummy

    while prev.next and prev.next.next:
        first = prev.next
        second = first.next

        # Swap
        first.next = second.next
        second.next = first
        prev.next = second

        prev = first

    return dummy.next
```

**Step-by-step:**

```
1 → 2 → 3 → 4

Step 1: Swap 1 and 2
        prev → 2 → 1 → 3 → 4

Step 2: Swap 3 and 4
        prev → 2 → 1 → 4 → 3
```

**Solution - Recursive:**

```python
def swap_pairs_recursive(head: ListNode | None) -> ListNode | None:
    """Swap nodes in pairs recursively."""
    if head is None or head.next is None:
        return head

    second = head.next
    head.next = swap_pairs_recursive(second.next)
    second.next = head

    return second
```

**Time:** O(n) | **Space:** O(1) iterative, O(n) recursive

---

## Hard Problems

### 8. Merge k Sorted Lists

**Problem:** Merge k sorted linked lists into one sorted list.

**Example:**
```
Input:  lists = [1 → 4 → 5, 1 → 3 → 4, 2 → 6]
Output: 1 → 1 → 2 → 3 → 4 → 4 → 5 → 6
```

**Solution - Min-Heap:**

```python
import heapq


def merge_k_lists(lists: list[ListNode | None]) -> ListNode | None:
    """Merge k sorted lists using min-heap."""
    dummy = ListNode(0)
    current = dummy
    min_heap: list[tuple[int, int, ListNode]] = []

    # Initialize heap with first node from each list
    for i, node in enumerate(lists):
        if node:
            heapq.heappush(min_heap, (node.val, i, node))

    while min_heap:
        val, i, node = heapq.heappop(min_heap)
        current.next = node
        current = current.next

        if node.next:
            heapq.heappush(min_heap, (node.next.val, i, node.next))

    return dummy.next
```

**Solution - Divide and Conquer:**

```python
def merge_k_lists_dc(lists: list[ListNode | None]) -> ListNode | None:
    """Merge k sorted lists using divide and conquer."""
    if not lists:
        return None

    def merge_two(l1: ListNode | None, l2: ListNode | None) -> ListNode | None:
        dummy = ListNode(0)
        curr = dummy
        while l1 and l2:
            if l1.val <= l2.val:
                curr.next = l1
                l1 = l1.next
            else:
                curr.next = l2
                l2 = l2.next
            curr = curr.next
        curr.next = l1 or l2
        return dummy.next

    def divide(left: int, right: int) -> ListNode | None:
        if left == right:
            return lists[left]
        if left > right:
            return None

        mid = (left + right) // 2
        left_list = divide(left, mid)
        right_list = divide(mid + 1, right)
        return merge_two(left_list, right_list)

    return divide(0, len(lists) - 1)
```

**Time:** O(N log k) where N is total nodes | **Space:** O(k) for heap

---

### 9. Reverse Nodes in k-Group

**Problem:** Reverse nodes in groups of k.

**Example:**
```
Input:  1 → 2 → 3 → 4 → 5, k = 2
Output: 2 → 1 → 4 → 3 → 5

Input:  1 → 2 → 3 → 4 → 5, k = 3
Output: 3 → 2 → 1 → 4 → 5
```

**Solution:**

```python
def reverse_k_group(head: ListNode | None, k: int) -> ListNode | None:
    """Reverse nodes in k-group."""
    # Check if k nodes exist
    count = 0
    node = head
    while node and count < k:
        node = node.next
        count += 1

    if count < k:
        return head

    # Reverse k nodes
    prev: ListNode | None = None
    current = head
    for _ in range(k):
        next_node = current.next
        current.next = prev
        prev = current
        current = next_node

    # head is now the tail of reversed group
    head.next = reverse_k_group(current, k)

    return prev
```

**Step-by-step (k=3):**

```
1 → 2 → 3 → 4 → 5

Step 1: Reverse first 3 nodes
        3 → 2 → 1 → 4 → 5

Step 2: Check remaining (2 < 3)
        Keep 4 → 5 as is

Result: 3 → 2 → 1 → 4 → 5
```

**Time:** O(n) | **Space:** O(n/k) stack space

---

## Helper Functions

```python
def create_list(values: list[int]) -> ListNode | None:
    """Create linked list from Python list."""
    if not values:
        return None

    head = ListNode(values[0])
    current = head
    for val in values[1:]:
        current.next = ListNode(val)
        current = current.next

    return head


def list_to_pylist(head: ListNode | None) -> list[int]:
    """Convert linked list to Python list."""
    result: list[int] = []
    while head:
        result.append(head.val)
        head = head.next
    return result


def create_cycle(head: ListNode | None, pos: int) -> None:
    """Create cycle at position pos (for testing)."""
    if head is None or pos < 0:
        return

    tail = head
    cycle_node = None
    index = 0

    while tail.next:
        if index == pos:
            cycle_node = tail
        tail = tail.next
        index += 1

    if index == pos:
        cycle_node = tail

    if cycle_node:
        tail.next = cycle_node
```

## Testing

```python
def test_problems() -> None:
    # Test Reverse
    head = create_list([1, 2, 3, 4, 5])
    result = reverse_list(head)
    assert list_to_pylist(result) == [5, 4, 3, 2, 1]

    # Test Merge Two Sorted
    l1 = create_list([1, 2, 4])
    l2 = create_list([1, 3, 4])
    result = merge_two_lists(l1, l2)
    assert list_to_pylist(result) == [1, 1, 2, 3, 4, 4]

    # Test Middle
    head = create_list([1, 2, 3, 4, 5])
    mid = middle_node(head)
    assert mid.val == 3  # type: ignore

    head = create_list([1, 2, 3, 4, 5, 6])
    mid = middle_node(head)
    assert mid.val == 4  # type: ignore

    # Test Has Cycle
    head = create_list([3, 2, 0, -4])
    assert has_cycle(head) is False  # No cycle by default

    # Test Remove Nth
    head = create_list([1, 2, 3, 4, 5])
    result = remove_nth_from_end(head, 2)
    assert list_to_pylist(result) == [1, 2, 3, 5]

    # Test Add Two Numbers
    l1 = create_list([2, 4, 3])
    l2 = create_list([5, 6, 4])
    result = add_two_numbers(l1, l2)
    assert list_to_pylist(result) == [7, 0, 8]

    # Test Swap Pairs
    head = create_list([1, 2, 3, 4])
    result = swap_pairs(head)
    assert list_to_pylist(result) == [2, 1, 4, 3]

    # Test Merge k Lists
    lists = [
        create_list([1, 4, 5]),
        create_list([1, 3, 4]),
        create_list([2, 6]),
    ]
    result = merge_k_lists(lists)
    assert list_to_pylist(result) == [1, 1, 2, 3, 4, 4, 5, 6]

    # Test Reverse k-Group
    head = create_list([1, 2, 3, 4, 5])
    result = reverse_k_group(head, 2)
    assert list_to_pylist(result) == [2, 1, 4, 3, 5]

    print("All linked list problem tests passed!")
```

## Pattern Summary

| Pattern | Problems | Key Insight |
|---------|----------|-------------|
| Two Pointers | Middle, Cycle, Remove Nth | Different speeds/gaps |
| Dummy Node | Merge, Add, Swap, Remove | Simplify edge cases |
| Recursion | Reverse, Swap, k-Group | Natural for linked lists |
| Heap | Merge k Lists | Track minimum efficiently |

## Tips for Linked List Problems

1. **Draw the list** - Visualize pointers and connections
2. **Use dummy node** - Simplifies head operations
3. **Save next before modifying** - Prevent losing references
4. **Check for None** - Always handle empty/single node cases
5. **Think about pointers** - prev, current, next pattern is common

---

[Back to Top](#)

---

[Back to Index](../README.md) | [Previous](./Circular.md) | [Next](../05-Stack/README.md)
