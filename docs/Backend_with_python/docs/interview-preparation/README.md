# Interview Preparation

> 100+ Python Backend Interview Questions

**Level:** Expert | **Time:** 5h

[Back to Index](../README.md) | [Previous: Projects](../12-projects/README.md)

---

## Table of Contents

- [Python Fundamentals](#python-famentals)
- [Object-Oriented Programming](#object-oriented-programming)
- [FastAPI](#fastapi)
- [Databases](#databases)
- [Redis](#redis)
- [Docker](#docker)
- [System Design](#system-design)
- [Authentication](#authentication)

---

## Python Fundamentals

### 1. What is the difference between a list and a tuple?

**Answer:** Lists are mutable (can be modified after creation), while tuples are immutable (cannot be modified). Lists use square brackets `[]`, tuples use parentheses `()`. Tuples can be used as dictionary keys, lists cannot. Tuples consume less memory.

```python
my_list = [1, 2, 3]
my_list.append(4)  # Works

my_tuple = (1, 2, 3)
# my_tuple.append(4)  # AttributeError
```

### 2. Explain `*args` and `**kwargs`.

**Answer:** `*args` passes variable positional arguments as a tuple. `**kwargs` passes variable keyword arguments as a dictionary. `*args` must come before `**kwargs`.

```python
def func(*args, **kwargs):
    print(args)    # (1, 2, 3)
    print(kwargs)  # {'a': 1, 'b': 2}

func(1, 2, 3, a=1, b=2)
```

### 3. What is a decorator?

**Answer:** A decorator is a function that takes another function and extends its behavior without modifying it. Applied with `@decorator_name` syntax.

```python
import functools

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        import time
        start = time.time()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {time.time() - start:.2f}s")
        return result
    return wrapper

@timer
def slow_function():
    import time
    time.sleep(1)
```

### 4. What is the GIL?

**Answer:** The Global Interpreter Lock is a mutex preventing multiple threads from executing Python bytecodes simultaneously. Python threads cannot achieve true parallelism for CPU-bound tasks. The GIL is released during I/O operations, making threading useful for I/O-bound tasks. Use multiprocessing for CPU-bound work.

### 5. Explain generators.

**Answer:** Generators yield values one at a time using `yield`, creating lazy iterators. They are memory-efficient and can represent infinite sequences.

```python
def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

fib = fibonacci()
next(fib)  # 0
next(fib)  # 1
next(fib)  # 1
```

### 6. What is the difference between `is` and `==`?

**Answer:** `is` checks identity (same object in memory). `==` checks equality (same value). Small integers (-5 to 256) are cached, so `is` may return True unexpectedly.

```python
a = [1, 2, 3]
b = [1, 2, 3]
c = a
print(a == b)  # True
print(a is b)  # False
print(a is c)  # True
```

### 7. Explain context managers.

**Answer:** Context managers define setup/teardown logic using `__enter__` and `__exit__` methods. The `with` statement ensures proper resource management even if exceptions occur.

```python
from contextlib import contextmanager

@contextmanager
def database_connection():
    conn = create_connection()
    try:
        yield conn
    finally:
        conn.close()

with database_connection() as conn:
    conn.execute("SELECT 1")
```

### 8. What are metaclasses?

**Answer:** A metaclass is the class of a class, defining how classes behave. `type` is the default metaclass. Custom metaclasses inherit from `type` for class validation, automatic attribute creation, and ORM frameworks.

```python
class SingletonMeta(type):
    _instances = {}
    def __call__(cls, *args, **kwargs):
        if cls not in cls._instances:
            cls._instances[cls] = super().__call__(*args, **kwargs)
        return cls._instances[cls]
```

### 9. Explain `async` and `await`.

**Answer:** `async` defines a coroutine function that can be paused and resumed. `await` suspends execution until the result is ready. Together they enable asynchronous programming for concurrent I/O operations.

```python
import asyncio

async def fetch_data():
    await asyncio.sleep(1)
    return {"data": "result"}

async def main():
    result = await fetch_data()
    print(result)

asyncio.run(main())
```

### 10. What are dataclasses?

**Answer:** Dataclasses automatically generate `__init__`, `__repr__`, `__eq__`, and other methods from class annotations. They reduce boilerplate for data-holding classes.

```python
from dataclasses import dataclass, field
from typing import List

@dataclass
class User:
    name: str
    email: str
    age: int = 0
    tags: List[str] = field(default_factory=list)
```

---

## Object-Oriented Programming

### 11. Inheritance vs Composition?

**Answer:** Inheritance is "is-a" (Dog is an Animal). Composition is "has-a" (Car has an Engine). Composition is generally preferred for flexibility and avoiding deep hierarchies.

### 12. SOLID principles?

**Answer:**
- **S**ingle Responsibility: One reason to change
- **O**pen/Closed: Open for extension, closed for modification
- **L**iskov Substitution: Subtypes substitutable for base types
- **I**nterface Segregation: Many specific interfaces over one general
- **D**ependency Inversion: Depend on abstractions, not concretions

```python
# Dependency Inversion
class OrderService:
    def __init__(self, repository: OrderRepository):
        self.repository = repository
```

### 13. Abstract classes vs interfaces?

**Answer:** Abstract classes can have both abstract and concrete methods. Python uses ABC for abstract base classes, which serve a similar purpose to interfaces.

```python
from abc import ABC, abstractmethod

class PaymentProcessor(ABC):
    @abstractmethod
    def charge(self, amount: float) -> dict:
        pass

    def validate_amount(self, amount: float) -> bool:
        return amount > 0
```

### 14. `__str__` vs `__repr__`?

**Answer:** `__str__` returns human-readable output (for `print()`). `__repr__` returns unambiguous developer output (for interactive mode). Always define `__repr__`.

### 15. Property decorators?

**Answer:** `@property` creates a getter accessible like an attribute. `@name.setter` creates a setter. Use for computed attributes and validation.

```python
class Circle:
    def __init__(self, radius):
        self._radius = radius

    @property
    def radius(self):
        return self._radius

    @radius.setter
    def radius(self, value):
        if value < 0:
            raise ValueError("Radius cannot be negative")
        self._radius = value
```

### 16. `@staticmethod` vs `@classmethod`?

**Answer:** `@staticmethod` receives no implicit first argument. `@classmethod` receives the class (`cls`) as the first argument. Static methods are utility functions; class methods are factory methods.

### 17. Multiple inheritance and MRO?

**Answer:** Multiple inheritance allows inheriting from multiple parents. The diamond problem causes ambiguity. Python uses C3 Linearization (MRO) to resolve method resolution order.

### 18. Descriptor protocol?

**Answer:** The descriptor protocol defines `__get__`, `__set__`, and `__delete__` methods for customizing attribute access. Properties, class methods, and static methods use descriptors internally.

### 19. `__slots__`?

**Answer:** `__slots__` restricts instance attributes to a defined set, preventing dynamic attribute creation. It reduces memory usage and improves access speed.

```python
class Point:
    __slots__ = ('x', 'y')
    def __init__(self, x, y):
        self.x = x
        self.y = y
```

### 20. Metaclass vs class decorator?

**Answer:** Metaclasses control class creation itself. Class decorators are simpler and modify existing classes after creation. Use decorators for most cases; metaclasses for ORMs or class validation.

---

## FastAPI

### 21. What is FastAPI?

**Answer:** FastAPI is a modern, high-performance Python web framework for APIs with automatic OpenAPI docs, type hint validation, async support, and dependency injection.

### 22. Dependency injection?

**Answer:** FastAPI has built-in dependency injection. Dependencies can be functions, classes, or generators. They can be nested and overridden for testing.

```python
from fastapi import Depends

async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

async def get_current_user(db = Depends(get_db)):
    return db.query(User).first()

@app.get("/users/me")
async def read_users_me(current_user = Depends(get_current_user)):
    return current_user
```

### 23. File uploads?

**Answer:** Use `UploadFile` and `File` types for multipart form data.

```python
from fastapi import File, UploadFile

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    contents = await file.read()
    with open(f"uploads/{file.filename}", "wb") as f:
        f.write(contents)
    return {"filename": file.filename}
```

### 24. Middleware?

**Answer:** Middleware processes requests before path operations and responses before sending. It modifies request/response, adds headers, handles CORS, or logs requests.

### 25. WebSocket implementation?

**Answer:** Use `WebSocket` class and `@app.websocket()` decorator. Handle connection lifecycle with `accept()`, `receive_text()`, `send_text()`, and `close()`.

### 26. Background tasks?

**Answer:** Use `BackgroundTasks` for simple tasks. For complex workflows, use Celery or other task queues.

```python
from fastapi import BackgroundTasks

def send_email(email: str, subject: str):
    pass

@app.post("/send-notification")
async def send_notification(email: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(send_email, email, "Notification")
    return {"message": "Notification sent"}
```

### 27. Request validation?

**Answer:** FastAPI uses Pydantic models for automatic request/response validation with type hints and custom validators.

### 28. How to handle CORS?

**Answer:** Use `CORSMiddleware` to configure allowed origins, methods, and headers.

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://myapp.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 29. OpenAPI documentation?

**Answer:** FastAPI auto-generates OpenAPI docs at `/docs` (Swagger UI) and `/redoc` (ReDoc). Configure with `title`, `description`, and `version` parameters.

### 30. Testing FastAPI applications?

**Answer:** Use `TestClient` from `fastapi.testclient` or `httpx.AsyncClient` for async tests. Override dependencies for testing.

```python
from fastapi.testclient import TestClient

client = TestClient(app)

def test_get_users():
    response = client.get("/users")
    assert response.status_code == 200
```

---

## Databases

### 31. SQL vs NoSQL?

**Answer:** SQL databases are relational with fixed schemas and ACID compliance. NoSQL databases are non-relational with flexible schemas and horizontal scaling. Use SQL for complex queries and consistency; NoSQL for flexibility and scale.

### 32. What is an index?

**Answer:** An index is a data structure that improves query speed by allowing fast lookups. It works like a book index. Trade-off: indexes speed up reads but slow down writes and consume storage.

```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_orders_user_date ON orders(user_id, created_at);
```

### 33. Explain ACID properties.

**Answer:**
- **Atomicity:** All operations succeed or all fail
- **Consistency:** Database remains valid after transaction
- **Isolation:** Concurrent transactions don't interfere
- **Durability:** Committed data persists after crash

### 34. What are joins?

**Answer:** Joins combine rows from multiple tables based on related columns.
- `INNER JOIN`: Only matching rows
- `LEFT JOIN`: All left rows + matching right rows
- `RIGHT JOIN`: All right rows + matching left rows
- `FULL OUTER JOIN`: All rows from both tables

### 35. ORM vs raw SQL?

**Answer:** ORMs (SQLAlchemy) provide abstraction, type safety, and productivity. Raw SQL offers full control and performance. Use ORMs for CRUD; raw SQL for complex queries.

### 36. Connection pooling?

**Answer:** Connection pooling maintains a pool of reusable database connections, reducing overhead of creating new connections for each request.

```python
from asyncpg import create_pool

pool = await create_pool(
    "postgresql://user:pass@localhost/db",
    min_size=5,
    max_size=20
)
```

### 37. Database migrations?

**Answer:** Migrations are version-controlled database schema changes. Use Alembic with SQLAlchemy for reversible migrations.

### 38. N+1 query problem?

**Answer:** N+1 occurs when fetching a list then making individual queries for related data. Solve with eager loading or joins.

```python
# Bad: N+1
users = session.query(User).all()
for user in users:
    orders = session.query(Order).filter_by(user_id=user.id).all()

# Good: Eager loading
users = session.query(User).options(joinedload(User.orders)).all()
```

### 39. What is sharding?

**Answer:** Sharding distributes data across multiple database instances by a shard key. Each shard contains a subset of data, enabling horizontal scaling.

### 40. Read replicas?

**Answer:** Read replicas are copies of the primary database that handle read queries, distributing load and improving read performance while the primary handles writes.

---

## Redis

### 41. What is Redis?

**Answer:** Redis is an in-memory data store used as a cache, message broker, and database. It supports data structures like strings, hashes, lists, sets, and sorted sets with sub-millisecond latency.

### 42. Redis data types?

**Answer:**
- **Strings:** Text or binary data
- **Hashes:** Field-value maps
- **Lists:** Ordered collections
- **Sets:** Unordered unique collections
- **Sorted Sets:** Ordered collections with scores
- **Streams:** Append-only log

### 43. Caching strategies with Redis?

**Answer:**
- **Cache-aside:** App checks cache, then database
- **Write-through:** Write to both cache and database
- **Write-behind:** Write to cache, async write to database

### 44. Redis pub/sub?

**Answer:** Pub/sub enables message broadcasting. Publishers send messages to channels; subscribers receive them in real-time. Used for real-time notifications and event systems.

### 45. Redis persistence?

**Answer:** Redis offers RDB snapshots (periodic saves) and AOF (append-only file for every write). Use both for durability. Redis is primarily in-memory but can persist to disk.

---

## Docker

### 46. What is Docker?

**Answer:** Docker packages applications into lightweight, portable containers with all dependencies. Containers share the host OS kernel, unlike VMs, making them faster and more efficient.

### 47. Image vs Container?

**Answer:** An image is a read-only template (blueprint). A container is a runnable instance of an image. Multiple containers can run from one image.

### 48. Dockerfile instructions?

**Answer:** Key instructions: `FROM` (base image), `WORKDIR` (set directory), `COPY` (copy files), `RUN` (execute commands), `EXPOSE` (document port), `CMD` (default command).

### 49. Docker Compose?

**Answer:** Docker Compose defines multi-container applications in `docker-compose.yml`. It manages services, volumes, and networks with simple commands.

### 50. Multi-stage builds?

**Answer:** Multi-stage builds reduce image size by separating build and runtime stages. Build tools stay in the build stage; only production artifacts go to the final image.

---

## System Design

### 51. Horizontal vs vertical scaling?

**Answer:** Vertical scaling adds resources to existing servers (scale up). Horizontal scaling adds more servers (scale out). Vertical is simpler but has limits; horizontal is more complex but virtually unlimited.

### 52. Load balancing algorithms?

**Answer:**
- **Round Robin:** Distributes requests sequentially
- **Least Connections:** Routes to server with fewest connections
- **IP Hash:** Consistent routing based on client IP
- **Weighted:** Distributes based on server capacity

### 53. Caching strategies?

**Answer:**
- **Cache-aside:** App manages cache explicitly
- **Write-through:** Writes go to cache and database simultaneously
- **Write-behind:** Writes go to cache, database updated asynchronously

### 54. CAP theorem?

**Answer:** A distributed system can guarantee only two of three: Consistency, Availability, Partition tolerance. In practice, partition tolerance is required, so the choice is between CP (consistent) and AP (available).

### 55. What is an API gateway?

**Answer:** An API gateway is a single entry point handling routing, authentication, rate limiting, load balancing, and request/response transformation for microservices.

---

## Authentication

### 56. JWT structure?

**Answer:** JWT has three parts: Header (algorithm), Payload (claims), and Signature (verification). Stateless - server doesn't store session data.

### 57. OAuth 2.0 flow?

**Answer:**
1. Client redirects to authorization server
2. User authenticates and grants permission
3. Authorization server returns authorization code
4. Client exchanges code for access token
5. Client uses access token to access resources

### 58. API key vs JWT?

**Answer:** API keys are simple identifiers for rate limiting and tracking. JWTs contain user claims and expiration for stateless authentication. Use API keys for service-to-service; JWTs for user authentication.

### 59. Password hashing?

**Answer:** Use bcrypt, scrypt, or Argon2 for password hashing. Never use MD5 or SHA-256 alone. Always add a unique salt per password.

```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)
```

### 60. Refresh tokens?

**Answer:** Refresh tokens are long-lived tokens used to obtain new access tokens without re-authentication. Store them securely (httpOnly cookie or secure storage). Rotate on use.

---

## Additional Questions

### 61. What is a task queue?

**Answer:** A task queue (Celery, RQ) handles background jobs asynchronously. Workers process tasks from a queue, enabling non-blocking operations like email sending and report generation.

### 62. WebSockets vs SSE?

**Answer:** WebSockets provide full-duplex communication (bidirectional). Server-Sent Events (SSE) are server-to-client only. Use WebSockets for chat; SSE for notifications.

### 63. What is rate limiting?

**Answer:** Rate limiting restricts the number of requests a client can make within a time window. Algorithms include token bucket, sliding window, and fixed window.

### 64. Database indexing best practices?

**Answer:** Index columns used in WHERE, JOIN, and ORDER BY. Avoid over-indexing (slows writes). Use composite indexes for multi-column queries. Monitor slow queries.

### 65. What is eventual consistency?

**Answer:** A consistency model where replicas converge to the same state over time, not immediately. Used in distributed systems for availability and partition tolerance.

### 66. Reverse proxy?

**Answer:** A reverse proxy sits between clients and servers, handling load balancing, SSL termination, caching, and security. Nginx and HAProxy are common choices.

### 67. Health checks?

**Answer:** Health checks verify service availability. Implement `/health` endpoints checking database, cache, and external services. Use for load balancer routing and monitoring.

### 68. Structured logging?

**Answer:** Structured logging outputs logs as JSON with consistent fields (timestamp, level, message, request_id). Enables easy parsing, filtering, and analysis in log aggregation tools.

### 69. What is circuit breaker?

**Answer:** Circuit breaker prevents cascading failures by stopping requests to a failing service. It has three states: closed (normal), open (failing), and half-open (testing recovery).

### 70. Blue-green deployment?

**Answer:** Blue-green deployment maintains two identical environments. Traffic switches from blue (current) to green (new) after deployment. Enables instant rollback if issues arise.

---

## Exercises

### Exercise 1: Mock Interview Practice

Practice answering these questions out loud. Time yourself for 2-3 minutes per answer.

### Exercise 2: System Design Practice

Design a URL shortener system. Consider: database schema, API endpoints, caching, rate limiting, and scaling.

### Exercise 3: Code Review

Review the following code for SOLID principles violations, security issues, and performance problems.

### Exercise 4: Build a Project

Complete one of the projects from the Projects section. Focus on clean architecture and best practices.

### Exercise 5: whiteboard Practice

Practice designing systems on a whiteboard or paper. Explain your choices aloud as if in an interview.

---

[Next → Best Practices](../best-practices/README.md)
