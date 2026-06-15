# Comprehensions and Functional Patterns

> Master Python's concise data transformation tools

**Level:** Intermediate | **Time:** 2h

[Back to Index](../README.md) | [Previous: Type Hints](./04-type-hinting-dataclasses.md)

---

## Table of Contents

1. [List Comprehensions](#1-list-comprehensions)
2. [Dict Comprehensions](#2-dict-comprehensions)
3. [Set Comprehensions](#3-set-comprehensions)
4. [Generator Expressions](#4-generator-expressions)
5. [Walrus Operator in Comprehensions](#5-walrus-operator-in-comprehensions)
6. [Lambda Functions](#6-lambda-functions)
7. [map(), filter(), reduce()](#7-map-filter-reduce)
8. [sorted() with key parameter](#8-sorted-with-key-parameter)
9. [Closures and Free Variables](#9-closures-and-free-variables)
10. [Common Backend Patterns](#10-common-backend-patterns)
11. [Mini-Project: Async Web Scraper](#11-mini-project-async-web-scraper)
12. [Exercises](#12-exercises)

---

## 1. List Comprehensions

Concise syntax for creating lists, replacing verbose loops with expressive one-liners.

```python
# Basic syntax
squares = [x ** 2 for x in range(10)]

# With condition
evens = [x for x in range(20) if x % 2 == 0]

# With if-else
labels = ["even" if x % 2 == 0 else "odd" for x in range(5)]

# Nested
matrix = [[i * j for j in range(3)] for i in range(3)]

# Flatten nested list
nested = [[1, 2], [3, 4], [5, 6]]
flat = [num for sublist in nested for num in sublist]
# [1, 2, 3, 4, 5, 6]
```

---

## 2. Dict Comprehensions

Create dictionaries concisely using key-value expression syntax.

```python
squares_dict = {x: x ** 2 for x in range(5)}
# {0: 0, 1: 1, 2: 4, 3: 9, 4: 16}

original = {"a": 1, "b": 2, "c": 3}
inverted = {v: k for k, v in original.items()}
# {1: 'a', 2: 'b', 3: 'c'}

user_by_id = {user["id"]: user for user in users}
```

---

## 3. Set Comprehensions

Create sets using comprehension syntax, automatically deduplicating values.

```python
unique_lengths = {len(word) for word in ["hello", "world", "python"]}
# {5, 6}

numbers = [1, 2, 2, 3, 3, 3, 4]
unique = {num for num in numbers}
# {1, 2, 3, 4}

categories = {order["category"] for order in orders}
```

---

## 4. Generator Expressions

Use parentheses instead of brackets to create lazy iterators.

```python
# List comprehension - all values in memory
squares_list = [x ** 2 for x in range(1000000)]

# Generator expression - lazy evaluation
squares_gen = (x ** 2 for x in range(1000000))

import sys
print(sys.getsizeof(squares_list))  # ~8 MB
print(sys.getsizeof(squares_gen))   # ~200 bytes

# Use with built-in functions
total = sum(x ** 2 for x in range(1000000))
has_active = any(user["active"] for user in users)
all_valid = all(order["total"] > 0 for order in orders)
```

---

## 5. Walrus Operator in Comprehensions

Python 3.8+ walrus operator `:=` assigns values to variables as part of an expression.

```python
import re

texts = ["Hello World", "Python Programming"]
words = [
    match.group()
    for text in texts
    if (match := re.search(r'\b\w+\b', text))
]

numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
results = [
    (x, x ** 2)
    for x in numbers
    if x ** 2 > 20  # Compute once, use twice
]
```

---

## 6. Lambda Functions

Anonymous functions for short, one-off operations.

```python
square = lambda x: x ** 2
add = lambda a, b: a + b

# Good use cases
sorted_data = sorted(data, key=lambda x: x["timestamp"])
names = list(map(lambda u: u["name"], users))
```

| Feature | Lambda | def |
|---------|--------|-----|
| Name | Anonymous | Named |
| Body | Single expression | Multiple statements |
| Return | Implicit | Explicit |
| Use case | Short, one-off | Complex logic |

---

## 7. map(), filter(), reduce()

Functional programming tools for data transformation pipelines.

```python
from functools import reduce

numbers = [1, 2, 3, 4, 5]

squared = list(map(lambda x: x ** 2, numbers))
evens = list(filter(lambda x: x % 2 == 0, numbers))
total = reduce(lambda a, b: a + b, numbers)
```

### Backend Example

```python
orders = [{"total": 100}, {"total": 200}, {"total": 150}]
total_revenue = reduce(lambda acc, order: acc + order["total"], orders, 0)
```

---

## 8. sorted() with key parameter

Custom sorting using key functions for complex data structures.

```python
users = [
    {"name": "Charlie", "age": 35},
    {"name": "Alice", "age": 25},
    {"name": "Bob", "age": 30}
]

sorted_by_age = sorted(users, key=lambda u: u["age"])
sorted_users = sorted(users, key=lambda u: (u["age"], u["name"]))

products = [
    {"name": "A", "price": 100, "rating": 4.5},
    {"name": "B", "price": 50, "rating": 4.8}
]
sorted_by_value = sorted(products, key=lambda p: p["price"] / p["rating"], reverse=True)
```

---

## 9. Closures and Free Variables

Functions that remember values from their enclosing scope.

### Basic Closure

```python
def outer_function(x):
    def inner_function(y):
        return x + y  # x is a free variable
    return inner_function

add_five = outer_function(5)
print(add_five(3))  # 8
```

### Memoization Decorator

```python
def memoize(func):
    cache = {}

    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)
        return cache[args]

    wrapper.cache = cache
    return wrapper

@memoize
def fibonacci(n):
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)
```

### Late Binding Pitfall

```python
# Problem
functions = [lambda: i for i in range(5)]
print([f() for f in functions])  # [4, 4, 4, 4, 4]

# Solution: Use default argument
functions = [lambda i=i: i for i in range(5)]
print([f() for f in functions])  # [0, 1, 2, 3, 4]
```

---

## 10. Common Backend Patterns

### Data Transformation

```python
api_response = {
    "users": [
        {"id": 1, "first_name": "Alice", "last_name": "Smith"},
        {"id": 2, "first_name": "Bob", "last_name": "Jones"}
    ]
}

user_list = [
    {
        "id": user["id"],
        "full_name": f"{user['first_name']} {user['last_name']}"
    }
    for user in api_response["users"]
]
```

### Database Query Results

```python
query_results = [(1, "Alice", 100.0), (2, "Bob", 200.0), (3, "Charlie", 150.0)]

users_dict = {row[0]: {"name": row[1], "balance": row[2]} for row in query_results}

high_balance_users = [
    {"id": row[0], "name": row[1]}
    for row in query_results if row[2] > 150.0
]
```

### Validation

```python
request_data = {"name": "John", "email": "john@example.com", "age": 30}

required_fields = ["name", "email", "password"]
missing = [field for field in required_fields if field not in request_data]

invalid_fields = [
    field for field, value in request_data.items()
    if not isinstance(value, str) and field in ["name", "email"]
]
```

---

## 11. Mini-Project: Async Web Scraper

### models.py

```python
from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional, List

@dataclass
class ScrapedPage:
    url: str
    title: str
    content: str
    links: List[str] = field(default_factory=list)
    scraped_at: datetime = field(default_factory=datetime.now)
    status_code: int = 200
    error: Optional[str] = None

    def to_dict(self) -> dict:
        return {
            "url": self.url,
            "title": self.title,
            "content": self.content,
            "links": self.links,
            "scraped_at": self.scraped_at.isoformat(),
            "status_code": self.status_code,
            "error": self.error
        }
```

### rate_limiter.py

```python
import asyncio
import time
from collections import deque

class RateLimiter:
    def __init__(self, requests_per_second: float):
        self.rate = requests_per_second
        self.interval = 1.0 / requests_per_second
        self.timestamps = deque()
        self.lock = asyncio.Lock()

    async def acquire(self):
        async with self.lock:
            now = time.time()
            while self.timestamps and now - self.timestamps[0] > 1.0:
                self.timestamps.popleft()
            if len(self.timestamps) >= self.rate:
                sleep_time = self.interval - (now - self.timestamps[0])
                await asyncio.sleep(sleep_time)
            self.timestamps.append(time.time())
```

### parser.py

```python
from bs4 import BeautifulSoup
from models import ScrapedPage

class HTMLParser:
    @staticmethod
    def parse(url: str, html: str, status_code: int) -> ScrapedPage:
        soup = BeautifulSoup(html, 'html.parser')
        title = soup.title.string if soup.title else "No Title"
        content = soup.get_text(separator=' ', strip=True)
        links = [a.get('href', '') for a in soup.find_all('a', href=True)]

        return ScrapedPage(
            url=url,
            title=title,
            content=content[:1000],
            links=links,
            status_code=status_code
        )
```

### scraper.py

```python
import asyncio
import aiohttp
from typing import List, Optional
from rate_limiter import RateLimiter
from parser import HTMLParser
from models import ScrapedPage

class AsyncScraper:
    def __init__(self, max_concurrent: int = 10, requests_per_second: float = 5.0):
        self.rate_limiter = RateLimiter(requests_per_second)
        self.session: Optional[aiohttp.ClientSession] = None
        self.semaphore = asyncio.Semaphore(max_concurrent)
        self.stats = {"success": 0, "failed": 0}

    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self

    async def __aexit__(self, *args):
        if self.session:
            await self.session.close()

    async def fetch_page(self, url: str) -> ScrapedPage:
        try:
            await self.rate_limiter.acquire()
            async with self.semaphore:
                async with self.session.get(url) as response:
                    html = await response.text()
                    self.stats["success"] += 1
                    return HTMLParser.parse(url, html, response.status)
        except Exception as e:
            self.stats["failed"] += 1
            return ScrapedPage(url=url, title="Error", content="", error=str(e))

    async def scrape_urls(self, urls: List[str]) -> List[ScrapedPage]:
        tasks = [self.fetch_page(url) for url in urls]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        return [r for r in results if isinstance(r, ScrapedPage)]
```

### main.py

```python
import asyncio
from scraper import AsyncScraper

async def main():
    urls = [
        "https://python.org",
        "https://docs.python.org",
        "https://pypi.org",
    ]

    async with AsyncScraper() as scraper:
        results = await scraper.scrape_urls(urls)

        successful = [r for r in results if r.status_code == 200]
        titles = {r.url: r.title for r in successful}
        all_links = [link for r in results for link in r.links]

        print(f"Scraped: {len(successful)}/{len(results)}")
        print(f"Found: {len(set(all_links))} unique links")

if __name__ == "__main__":
    asyncio.run(main())
```

---

## 12. Exercises

### Exercise 1: List Comprehension

Flatten a nested dictionary into key-value pairs:

```python
nested = {
    "user": {"name": "Alice", "age": 25},
    "address": {"city": "NYC", "zip": "10001"}
}

# Expected: [('user.name', 'Alice'), ('user.age', 25), ('address.city', 'NYC'), ('address.zip', '10001')]
```

### Exercise 2: Dict Comprehension

Create a word frequency counter:

```python
text = "the cat sat on the mat the cat"

# Expected: {'the': 3, 'cat': 2, 'sat': 1, 'on': 1, 'mat': 1}
```

### Exercise 3: Generator Expression

Create a generator that yields Fibonacci numbers up to n:

```python
def fibonacci_gen(n):
    # Your code here
    pass

list(fibonacci_gen(100))  # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]
```

### Exercise 4: Lambda and sorted

Sort students by grade (descending), then name (ascending):

```python
students = [
    {"name": "Alice", "grade": 88},
    {"name": "Bob", "grade": 95},
    {"name": "Charlie", "grade": 88},
    {"name": "Diana", "grade": 95}
]
```

### Exercise 5: Closure

Create a counter decorator that tracks function call counts:

```python
@call_counter
def my_func():
    return "hello"

my_func()
my_func()
print(my_func.call_count)  # 2
```

### Exercise 6: map/filter/reduce

Calculate total revenue from completed orders:

```python
from functools import reduce

orders = [
    {"id": 1, "status": "completed", "total": 100},
    {"id": 2, "status": "pending", "total": 50},
    {"id": 3, "status": "completed", "total": 200},
]
# Expected: 300
```

---

## Solutions

<details>
<summary>Click to view solutions</summary>

**Solution 1:**
```python
result = [
    (f"{parent}.{child}", value)
    for parent, details in nested.items()
    for child, value in details.items()
]
```

**Solution 2:**
```python
words = text.split()
word_freq = {word: words.count(word) for word in set(words)}
```

**Solution 3:**
```python
def fibonacci_gen(n):
    a, b = 0, 1
    while a < n:
        yield a
        a, b = b, a + b
```

**Solution 4:**
```python
sorted_students = sorted(students, key=lambda s: (-s["grade"], s["name"]))
```

**Solution 5:**
```python
def call_counter(func):
    def wrapper(*args, **kwargs):
        wrapper.call_count += 1
        return func(*args, **kwargs)
    wrapper.call_count = 0
    return wrapper
```

**Solution 6:**
```python
completed = filter(lambda o: o["status"] == "completed", orders)
total = reduce(lambda acc, o: acc + o["total"], completed, 0)
```

</details>

---

## Key Takeaways

1. **Comprehensions** are concise, readable ways to create lists, dicts, and sets
2. **Generator expressions** are memory-efficient for large datasets
3. **Lambda functions** are best for short, one-off operations
4. **map/filter/reduce** enable functional data pipelines
5. **sorted() with key** allows flexible custom sorting
6. **Closures** remember values from their enclosing scope

---

[Back to Index](../README.md) | [Next: Databases](./06-databases.md)
