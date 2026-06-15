# Generators & Iterators

> Master lazy evaluation and custom iteration — essential for memory-efficient backend data processing.

**Level:** Intermediate | **Time:** 2.5h | **Prerequisites:** Decorators, Functions

[Back to Index](./00-index.md) | [Previous: Decorators](./01-decorators.md) | [Next: Async Programming](./03-async-programming.md)

---

## Prerequisites

- Understanding of function scope and state
- Familiarity with loops and iteration
- Basic knowledge of `itertools` concepts

## Learning Outcomes

By the end of this section, you will be able to:

- Create generator functions using `yield` and understand lazy evaluation
- Use `send()` and `throw()` to interact with generators
- Build generator pipelines for multi-stage data processing
- Create infinite generators for sequences
- Leverage `itertools` for efficient iteration patterns
- Implement the Iterator protocol with custom `__iter__` and `__next__`
- Apply generators and iterators to real backend scenarios (DB streaming, file processing, pagination)

---

# Generators (Detailed)

Generators are special functions that use the `yield` keyword to return a sequence of values lazily (one at a time). They are memory-efficient and perfect for handling large datasets.

## 1.1 Generator Functions with yield

A generator function uses `yield` instead of `return`. When called, it returns a generator object that can be iterated over:

```python
def count_up_to(n):
    """Generator that counts from 1 to n."""
    i = 1
    while i <= n:
        yield i
        i += 1

# Using the generator
counter = count_up_to(5)
print(next(counter))  # 1
print(next(counter))  # 2
print(next(counter))  # 3

# Or iterating with a loop
for num in count_up_to(5):
    print(num)  # 1, 2, 3, 4, 5
```

**Key Point:** Generators maintain their state between yields. When you call `next()`, execution resumes right after the last `yield`.

## 1.2 yield vs return

| Feature | yield | return |
|---------|-------|--------|
| State | Maintains function state | Clears function state |
| Memory | Lazy evaluation (memory efficient) | Stores all results in memory |
| Execution | Pauses and resumes | Terminates function |
| Use case | Large sequences | Single result |

```python
# return - loads all data into memory
def get_all_users():
    users = []
    for user in db.query(User).all():
        users.append(user)
    return users  # Returns entire list at once

# yield - loads data one at a time
def get_users_generator():
    for user in db.query(User).all():
        yield user  # Returns one user at a time
```

## 1.3 Generator Expressions

Similar to list comprehensions but use parentheses:

```python
# List comprehension (creates entire list in memory)
squares_list = [x**2 for x in range(1000000)]

# Generator expression (creates generator object)
squares_gen = (x**2 for x in range(1000000))

# Memory comparison
import sys
print(sys.getsizeof(squares_list))  # ~8 MB
print(sys.getsizeof(squares_gen))   # ~200 bytes

# Using generator expression
for square in squares_gen:
    if square > 100:
        break
    print(square)
```

## 1.4 send() and throw()

Generators can receive values and handle exceptions:

```python
def accumulator():
    """Generator that accumulates values."""
    total = 0
    while True:
        value = yield total
        if value is None:
            break
        total += value

# Using send()
acc = accumulator()
next(acc)  # Prime the generator
print(acc.send(10))  # 10
print(acc.send(20))  # 30
print(acc.send(30))  # 60

# Using throw()
def sensitive_generator():
    try:
        while True:
            yield "Working"
    except ValueError:
        yield "Error handled"
    finally:
        print("Generator closing")

gen = sensitive_generator()
print(next(gen))  # Working
print(gen.throw(ValueError, "Something went wrong"))  # Error handled
```

## 1.5 Generator Pipelines

Chain multiple generators together to process data:

```python
def read_data(file_path):
    """Stage 1: Read lines from file."""
    with open(file_path, 'r') as f:
        for line in f:
            yield line.strip()

def filter_comments(lines):
    """Stage 2: Filter out comment lines."""
    for line in lines:
        if not line.startswith('#'):
            yield line

def parse_numbers(lines):
    """Stage 3: Convert strings to numbers."""
    for line in lines:
        yield int(line)

def running_average(numbers):
    """Stage 4: Calculate running average."""
    total = 0
    count = 0
    for num in numbers:
        total += num
        count += 1
        yield total / count

# Pipeline
data = read_data('numbers.txt')
filtered = filter_comments(data)
numbers = parse_numbers(filtered)
averages = running_average(numbers)

for avg in averages:
    print(f"Running average: {avg:.2f}")
```

## 1.6 Infinite Generators

Generators can produce infinite sequences:

```python
def fibonacci():
    """Infinite Fibonacci sequence generator."""
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

# Use with islice to get finite number of values
from itertools import islice

fib = fibonacci()
first_10 = list(islice(fib, 10))
print(first_10)  # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]

def count_from(start=0, step=1):
    """Infinite counter."""
    count = start
    while True:
        yield count
        count += step

# Count by 2s
counter = count_from(start=0, step=2)
first_5_evens = list(islice(counter, 5))
print(first_5_evens)  # [0, 2, 4, 6, 8]
```

## 1.7 itertools Module

The `itertools` module provides powerful tools for working with iterators:

```python
import itertools

# chain - Combine multiple iterables
list1 = [1, 2, 3]
list2 = [4, 5, 6]
combined = itertools.chain(list1, list2)
print(list(combined))  # [1, 2, 3, 4, 5, 6]

# islice - Slice an iterator
nums = itertools.count(1)
first_10 = list(itertools.islice(nums, 10))
print(first_10)  # [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

# groupby - Group consecutive elements
data = [('A', 1), ('A', 2), ('B', 3), ('B', 4), ('A', 5)]
data.sort(key=lambda x: x[0])  # Must be sorted first
for key, group in itertools.groupby(data, key=lambda x: x[0]):
    print(key, list(group))

# product - Cartesian product
colors = ['red', 'blue']
sizes = ['S', 'M', 'L']
print(list(itertools.product(colors, sizes)))
# [('red', 'S'), ('red', 'M'), ('red', 'L'), ('blue', 'S'), ...]

# combinations and permutations
items = ['A', 'B', 'C']
print(list(itertools.combinations(items, 2)))  # [('A', 'B'), ('A', 'C'), ('B', 'C')]
print(list(itertools.permutations(items, 2)))  # [('A', 'B'), ('A', 'C'), ('B', 'A'), ...]
```

## 1.8 Backend Use Cases

### Database Query Streaming

```python
def stream_users(batch_size=100):
    """Stream users from database in batches."""
    offset = 0
    while True:
        users = db.query(User).offset(offset).limit(batch_size).all()
        if not users:
            break
        for user in users:
            yield user
        offset += batch_size

# Process users without loading all into memory
for user in stream_users():
    process_user(user)
```

### Large File Processing

```python
def process_large_file(file_path):
    """Process a large file line by line."""
    with open(file_path, 'r') as f:
        for line in f:
            yield line.strip()

# Count words in a large file without loading it entirely
def count_words(file_path):
    word_count = {}
    for line in process_large_file(file_path):
        for word in line.split():
            word_count[word] = word_count.get(word, 0) + 1
    return word_count
```

### Paginated API Responses

```python
def fetch_all_pages(base_url, params=None):
    """Fetch all pages from a paginated API."""
    page = 1
    while True:
        response = requests.get(
            base_url,
            params={**(params or {}), 'page': page}
        )
        data = response.json()
        
        if not data['results']:
            break
        
        for item in data['results']:
            yield item
        
        if not data.get('next'):
            break
        page += 1

# Process all items from paginated API
for item in fetch_all_pages('https://api.example.com/items'):
    process_item(item)
```

---

# Iterators

Iterators provide a way to traverse through a collection of values, one at a time.

## 2.1 Iterator Protocol

```python
class CountingIterator:
    """Custom iterator that counts from 1 to n."""
    
    def __init__(self, n):
        self.n = n
        self.current = 1
    
    def __iter__(self):
        return self
    
    def __next__(self):
        if self.current > self.n:
            raise StopIteration
        value = self.current
        self.current += 1
        return value

# Usage
counter = CountingIterator(5)
print(next(counter))  # 1
print(next(counter))  # 2

# Can be used in for loop
for num in CountingIterator(5):
    print(num)  # 1, 2, 3, 4, 5
```

## 2.2 __iter__ and __next__

```python
class FibonacciIterator:
    """Iterator for Fibonacci sequence."""
    
    def __init__(self, max_count=None):
        self.max_count = max_count
        self.count = 0
        self.a, self.b = 0, 1
    
    def __iter__(self):
        return self
    
    def __next__(self):
        if self.max_count and self.count >= self.max_count:
            raise StopIteration
        
        value = self.a
        self.a, self.b = self.b, self.a + self.b
        self.count += 1
        return value

# Usage
fib = FibonacciIterator(max_count=10)
print(list(fib))  # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
```

## 2.3 Custom Iterators

```python
class FileLineIterator:
    """Iterator that reads file line by line."""
    
    def __init__(self, file_path):
        self.file_path = file_path
        self.file = None
    
    def __iter__(self):
        return self
    
    def __next__(self):
        if self.file is None:
            self.file = open(self.file_path, 'r')
        
        line = self.file.readline()
        if not line:
            self.file.close()
            raise StopIteration
        
        return line.strip()
    
    def __del__(self):
        if self.file and not self.file.closed:
            self.file.close()

# Usage
for line in FileLineIterator('data.txt'):
    process(line)
```

## 2.4 itertools Module (Expanded)

```python
import itertools

# accumulate - Running totals
nums = [1, 2, 3, 4, 5]
running_sum = list(itertools.accumulate(nums))
print(running_sum)  # [1, 3, 6, 10, 15]

# chain.from_iterable - Flatten nested iterables
nested = [[1, 2], [3, 4], [5, 6]]
flat = list(itertools.chain.from_iterable(nested))
print(flat)  # [1, 2, 3, 4, 5, 6]

# compress - Filter based on selectors
data = ['A', 'B', 'C', 'D', 'E']
selectors = [1, 0, 1, 0, 1]
filtered = list(itertools.compress(data, selectors))
print(filtered)  # ['A', 'C', 'E']

# dropwhile and takewhile
nums = [1, 2, 3, 4, 5, 6, 1, 2]
result = list(itertools.dropwhile(lambda x: x < 4, nums))
print(result)  # [4, 5, 6, 1, 2]

result = list(itertools.takewhile(lambda x: x < 4, nums))
print(result)  # [1, 2, 3]

# starmap
pairs = [(2, 3), (4, 5), (6, 7)]
result = list(itertools.starmap(pow, pairs))
print(result)  # [8, 1024, 279936]
```

## 2.5 Built-in Iterators

```python
# enumerate
for index, value in enumerate(['a', 'b', 'c']):
    print(f"{index}: {value}")

# zip
names = ['Alice', 'Bob', 'Charlie']
ages = [25, 30, 35]
for name, age in zip(names, ages):
    print(f"{name} is {age}")

# map
numbers = [1, 2, 3, 4]
squared = map(lambda x: x**2, numbers)
print(list(squared))  # [1, 4, 9, 16]

# filter
evens = filter(lambda x: x % 2 == 0, range(10))
print(list(evens))  # [0, 2, 4, 6, 8]

# reversed
for num in reversed(range(5)):
    print(num)  # 4, 3, 2, 1, 0
```

---

## Exercises

1. **Prime Generator** — Create a generator that yields prime numbers indefinitely.
2. **Batch Processor** — Build a generator that processes items from a list in batches of size N.
3. **File Reader** — Implement a generator that reads large CSV files row by row without loading the entire file.
4. **Sliding Window** — Create a custom iterator that yields sliding windows of size N over a sequence.
5. **Database Stream** — Write a generator pipeline that streams data from a database, transforms it, and writes to a file — all without loading everything into memory.
6. **Tree Iterator** — Implement a custom iterator that performs in-order traversal of a binary tree.

---

## Interview Questions

1. What is the difference between a generator and an iterator?
2. How does `yield` differ from `return`?
3. What are the memory benefits of using generators?
4. Explain the `send()` method in generators.
5. When would you use a generator over a list?
6. What is the iterator protocol and how does `for` loop use it?

---

[Back to Index](./00-index.md) | [Previous: Decorators](./01-decorators.md) | [Next: Async Programming](./03-async-programming.md)
