# Async Programming

> Build concurrent, non-blocking backend services with Python's asyncio — essential for high-performance APIs and real-time systems.

**Level:** Intermediate | **Time:** 2.5h | **Prerequisites:** Generators & Iterators, Decorators

[Back to Index](./00-index.md) | [Previous: Generators & Iterators](./02-generators-iterators.md) | [Next: Type Hinting & Dataclasses](./04-type-hinting-dataclasses.md)

---

## Prerequisites

- Understanding of generators and the `yield` keyword
- Familiarity with decorators (for async decorators)
- Basic knowledge of HTTP requests
- Understanding of concurrency concepts

## Learning Outcomes

By the end of this section, you will be able to:

- Write async functions using `async/await` syntax
- Run multiple coroutines concurrently with `asyncio.gather()` and `create_task()`
- Use `asyncio.Queue` for producer-consumer patterns
- Implement async context managers and async generators
- Build async HTTP clients with `aiohttp`
- Apply async programming to real backend scenarios (concurrent API calls, background tasks, WebSocket handling)

---

# Async Programming (Detailed)

Asynchronous programming allows you to write concurrent code using `async/await` syntax. It's essential for building high-performance backend services.

## 1.1 asyncio Basics

```python
import asyncio

# Define an async function (coroutine)
async def say_hello():
    print("Hello")
    await asyncio.sleep(1)  # Non-blocking sleep
    print("World")

# Run the coroutine
asyncio.run(say_hello())

# Or in Python 3.7+
loop = asyncio.get_event_loop()
loop.run_until_complete(say_hello())
```

## 1.2 async/await Syntax

```python
import asyncio

async def fetch_data(url, delay):
    """Simulate an async API call."""
    print(f"Fetching {url}")
    await asyncio.sleep(delay)  # Simulate network delay
    print(f"Completed {url}")
    return f"Data from {url}"

async def main():
    # Sequential execution (slow)
    result1 = await fetch_data("api/users", 2)
    result2 = await fetch_data("api/posts", 1)
    
    # Parallel execution (fast)
    result1, result2 = await asyncio.gather(
        fetch_data("api/users", 2),
        fetch_data("api/posts", 1)
    )

asyncio.run(main())
```

## 1.3 Coroutines vs Generators

| Feature | Coroutines | Generators |
|---------|-----------|------------|
| Keyword | async def | def |
| Execution | await | next() |
| Purpose | Async operations | Lazy iteration |
| State | Suspended at await | Suspended at yield |
| Return | Can return values | Yields values |

```python
# Generator
def my_generator():
    yield 1
    yield 2
    yield 3

# Coroutine
async def my_coroutine():
    await asyncio.sleep(1)
    return 1
```

## 1.4 asyncio.gather()

Run multiple coroutines concurrently:

```python
import asyncio
import aiohttp

async def fetch_url(session, url):
    async with session.get(url) as response:
        return await response.json()

async def main():
    urls = [
        'https://api.example.com/users',
        'https://api.example.com/posts',
        'https://api.example.com/comments'
    ]
    
    async with aiohttp.ClientSession() as session:
        # Run all requests concurrently
        tasks = [fetch_url(session, url) for url in urls]
        results = await asyncio.gather(*tasks)
        
        for result in results:
            print(result)

asyncio.run(main())
```

## 1.5 asyncio.create_task()

Create tasks for concurrent execution:

```python
import asyncio

async def background_task(name, duration):
    print(f"Task {name} started")
    await asyncio.sleep(duration)
    print(f"Task {name} completed")
    return f"Result from {name}"

async def main():
    # Create tasks
    task1 = asyncio.create_task(background_task("A", 2))
    task2 = asyncio.create_task(background_task("B", 1))
    
    # Tasks are now running concurrently
    result1 = await task1
    result2 = await task2
    
    print(f"Results: {result1}, {result2}")

asyncio.run(main())
```

## 1.6 asyncio.Queue

Thread-safe queue for producer-consumer patterns:

```python
import asyncio

async def producer(queue, n):
    for i in range(n):
        await asyncio.sleep(1)
        item = f"item {i}"
        await queue.put(item)
        print(f"Produced: {item}")
    await queue.put(None)  # Signal completion

async def consumer(queue):
    while True:
        item = await queue.get()
        if item is None:
            break
        print(f"Consumed: {item}")
        await asyncio.sleep(0.5)  # Simulate processing
        queue.task_done()

async def main():
    queue = asyncio.Queue(maxsize=10)
    
    producer_task = asyncio.create_task(producer(queue, 5))
    consumer_task = asyncio.create_task(consumer(queue))
    
    await asyncio.gather(producer_task, consumer_task)

asyncio.run(main())
```

## 1.7 Async Context Managers

```python
import aiohttp
from contextlib import asynccontextmanager

@asynccontextmanager
async def async_db_connection(host, port):
    """Async context manager for database connections."""
    conn = await asyncpg.connect(host=host, port=port)
    try:
        yield conn
    finally:
        await conn.close()

# Usage
async def main():
    async with async_db_connection('localhost', 5432) as conn:
        result = await conn.fetch("SELECT * FROM users")
        print(result)
```

## 1.8 Async Generators

```python
async def async_range(start, stop):
    """Async generator that yields numbers."""
    for i in range(start, stop):
        await asyncio.sleep(0.1)  # Simulate async operation
        yield i

async def main():
    async for num in async_range(0, 5):
        print(num)

# Async generator expression
async def process_items():
    result = [num async for num in async_range(0, 10) if num % 2 == 0]
    print(result)  # [0, 2, 4, 6, 8]
```

## 1.9 aiohttp for HTTP Requests

```python
import aiohttp
import asyncio

class APIClient:
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = None
    
    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def get(self, endpoint):
        async with self.session.get(f"{self.base_url}/{endpoint}") as response:
            return await response.json()
    
    async def post(self, endpoint, data):
        async with self.session.post(
            f"{self.base_url}/{endpoint}",
            json=data
        ) as response:
            return await response.json()

# Usage
async def main():
    async with APIClient("https://api.example.com") as client:
        users = await client.get("users")
        new_user = await client.post("users", {"name": "John"})

asyncio.run(main())
```

## 1.10 Backend Use Cases

### Concurrent API Calls

```python
import asyncio
import aiohttp

async def fetch_all_users(session, user_ids):
    """Fetch multiple users concurrently."""
    async def fetch_user(user_id):
        async with session.get(f"https://api.example.com/users/{user_id}") as resp:
            return await resp.json()
    
    tasks = [fetch_user(uid) for uid in user_ids]
    return await asyncio.gather(*tasks)

async def main():
    user_ids = [1, 2, 3, 4, 5]
    async with aiohttp.ClientSession() as session:
        users = await fetch_all_users(session, user_ids)
        print(users)
```

### Background Tasks

```python
import asyncio
from asyncio import Queue

class BackgroundTaskProcessor:
    def __init__(self):
        self.queue = Queue()
        self.running = False
    
    async def start(self):
        self.running = True
        asyncio.create_task(self._process_queue())
    
    async def stop(self):
        self.running = False
        await self.queue.put(None)
    
    async def add_task(self, task):
        await self.queue.put(task)
    
    async def _process_queue(self):
        while self.running:
            task = await self.queue.get()
            if task is None:
                break
            try:
                await task()
            except Exception as e:
                print(f"Task error: {e}")
            finally:
                self.queue.task_done()

# Usage
async def main():
    processor = BackgroundTaskProcessor()
    await processor.start()
    
    await processor.add_task(lambda: print("Task 1"))
    await processor.add_task(lambda: print("Task 2"))
    
    await asyncio.sleep(1)
    await processor.stop()
```

---

## Exercises

1. **Concurrent HTTP Client** — Build an async HTTP client that fetches multiple URLs concurrently and aggregates results.
2. **Producer-Consumer** — Implement a producer-consumer pattern using `asyncio.Queue` with multiple producers and consumers.
3. **Async Connection Pool** — Create an async database connection pool that manages connections efficiently.
4. **WebSocket Client** — Build a WebSocket client for real-time data streaming.
5. **Rate-Limited API Client** — Implement rate limiting for async API calls to avoid overwhelming servers.
6. **Async Task Scheduler** — Build a task scheduler that runs periodic background tasks using asyncio.

---

## Interview Questions

1. What is the difference between `asyncio.gather()` and `asyncio.create_task()`?
2. How does async/await differ from multithreading?
3. When should you use async programming vs threading?
4. What is the event loop in asyncio?
5. How do you handle exceptions in async code?
6. What is the difference between a coroutine and a generator?

---

[Back to Index](./00-index.md) | [Previous: Generators & Iterators](./02-generators-iterators.md) | [Next: Type Hinting & Dataclasses](./04-type-hinting-dataclasses.md)
