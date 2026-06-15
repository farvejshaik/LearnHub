# Best Practices

> Write production-quality Python code

**Level:** Expert | **Time:** 3h

[Back to Index](../README.md) | [Previous: Interview Preparation](../interview-preparation/README.md)

---

## Table of Contents

- [Clean Code](#clean-code)
- [SOLID Principles](#solid-principles)
- [Design Patterns](#design-patterns)
- [Logging Best Practices](#logging-best-practices)
- [Error Handling Patterns](#error-handling-patterns)
- [Security Best Practices](#security-best-practices)
- [Performance Optimization](#performance-optimization)
- [Database Best Practices](#database-best-practices)
- [API Best Practices](#api-best-practices)
- [Code Review Checklist](#code-review-checklist)

---

## Clean Code

### Naming Conventions

```python
# Bad
def calc(a, b):
    return a * b + a * b * 0.1

x = get_data()
lst = [1, 2, 3]

# Good
def calculate_total_with_tax(price: float, quantity: int) -> float:
    subtotal = price * quantity
    tax = subtotal * 0.1
    return subtotal + tax

user = get_user_by_id(user_id)
active_users = [user for user in users if user.is_active]
```

### Functions

```python
# Bad: Function does too much
def process_user(data):
    # validates
    # creates user
    # sends email
    # logs activity
    # updates cache
    pass

# Good: Single responsibility
def validate_user_data(data: dict) -> bool:
    ...

def create_user(data: dict) -> User:
    ...

def send_welcome_email(user: User) -> None:
    ...

def log_user_activity(user: User, action: str) -> None:
    ...
```

### Comments

```python
# Bad: Unnecessary comment
# Increment count by 1
count += 1

# Bad: Misleading comment
# Returns the user
def get_order(order_id: int) -> Order:
    pass

# Good: Explain why, not what
# Apply 10% discount for loyalty members
discount = subtotal * 0.1 if user.is_loyalty_member else 0

# Good: Document complex logic
# Use Boyer-Moore majority vote algorithm to find
# the element appearing more than n/2 times
def find_majority_element(nums: list) -> int:
    ...
```

### Code Organization

```python
# Order imports correctly
# 1. Standard library
import os
import sys
from datetime import datetime

# 2. Third-party packages
from fastapi import FastAPI
from pydantic import BaseModel
from sqlalchemy import Column, String

# 3. Local application
from .models import User
from .schemas import UserCreate
from .services import UserService

# Constants at module level
MAX_RETRY_ATTEMPTS = 3
DEFAULT_PAGE_SIZE = 20
```

---

## SOLID Principles

### Single Responsibility

```python
# Bad
class User:
    def __init__(self, name, email):
        self.name = name
        self.email = email

    def save_to_database(self):
        ...

    def send_welcome_email(self):
        ...

    def generate_report(self):
        ...

# Good
class User:
    def __init__(self, name, email):
        self.name = name
        self.email = email

class UserRepository:
    def save(self, user: User):
        ...

class EmailService:
    def send_welcome(self, user: User):
        ...

class ReportGenerator:
    def generate_user_report(self, user: User):
        ...
```

### Open/Closed

```python
# Bad
def calculate_discount(user_type: str, amount: float) -> float:
    if user_type == "regular":
        return amount * 0.05
    elif user_type == "premium":
        return amount * 0.10
    elif user_type == "vip":
        return amount * 0.20
    return 0

# Good
class DiscountStrategy:
    def calculate(self, amount: float) -> float:
        raise NotImplementedError

class RegularDiscount(DiscountStrategy):
    def calculate(self, amount: float) -> float:
        return amount * 0.05

class PremiumDiscount(DiscountStrategy):
    def calculate(self, amount: float) -> float:
        return amount * 0.10

class VIPDiscount(DiscountStrategy):
    def calculate(self, amount: float) -> float:
        return amount * 0.20
```

### Liskov Substitution

```python
# Bad
class Bird:
    def fly(self):
        return "Flying"

class Penguin(Bird):
    def fly(self):
        raise NotImplementedError("Penguins can't fly")

# Good
class Bird:
    def move(self):
        return "Moving"

class FlyingBird(Bird):
    def fly(self):
        return "Flying"

class Penguin(Bird):
    def move(self):
        return "Swimming"
```

### Interface Segregation

```python
# Bad
class Worker:
    def work(self):
        pass
    def eat(self):
        pass
    def sleep(self):
        pass

# Good
class Workable:
    def work(self):
        pass

class Feedable:
    def eat(self):
        pass

class Sleepable:
    def sleep(self):
        pass

class Human(Workable, Feedable, Sleepable):
    pass

class Robot(Workable):
    pass
```

### Dependency Inversion

```python
# Bad
class MySQLDatabase:
    def query(self, sql: str):
        ...

class UserService:
    def __init__(self):
        self.db = MySQLDatabase()  # Concrete dependency

# Good
class Database(ABC):
    @abstractmethod
    def query(self, sql: str):
        pass

class MySQLDatabase(Database):
    def query(self, sql: str):
        ...

class UserService:
    def __init__(self, db: Database):  # Abstract dependency
        self.db = db
```

---

## Design Patterns

### Repository Pattern

```python
from abc import ABC, abstractmethod

class UserRepository(ABC):
    @abstractmethod
    async def find_by_id(self, user_id: int) -> User:
        pass

    @abstractmethod
    async def save(self, user: User) -> User:
        pass

    @abstractmethod
    async def delete(self, user_id: int) -> bool:
        pass

class PostgresUserRepository(UserRepository):
    def __init__(self, session: AsyncSession):
        self.session = session

    async def find_by_id(self, user_id: int) -> User:
        result = await self.session.get(User, user_id)
        return result

    async def save(self, user: User) -> User:
        self.session.add(user)
        await self.session.commit()
        return user
```

### Factory Pattern

```python
class PaymentProcessor(ABC):
    @abstractmethod
    def charge(self, amount: float) -> dict:
        pass

class StripeProcessor(PaymentProcessor):
    def charge(self, amount: float) -> dict:
        return {"provider": "stripe", "status": "success"}

class PayPalProcessor(PaymentProcessor):
    def charge(self, amount: float) -> dict:
        return {"provider": "paypal", "status": "success"}

class PaymentFactory:
    _processors = {
        "stripe": StripeProcessor,
        "paypal": PayPalProcessor,
    }

    @classmethod
    def create(cls, provider: str) -> PaymentProcessor:
        processor_class = cls._processors.get(provider)
        if not processor_class:
            raise ValueError(f"Unknown provider: {provider}")
        return processor_class()
```

### Strategy Pattern

```python
class SortStrategy(ABC):
    @abstractmethod
    def sort(self, data: list) -> list:
        pass

class BubbleSort(SortStrategy):
    def sort(self, data: list) -> list:
        return sorted(data)

class QuickSort(SortStrategy):
    def sort(self, data: list) -> list:
        if len(data) <= 1:
            return data
        pivot = data[len(data) // 2]
        left = [x for x in data if x < pivot]
        middle = [x for x in data if x == pivot]
        right = [x for x in data if x > pivot]
        return self.sort(left) + middle + self.sort(right)

class Sorter:
    def __init__(self, strategy: SortStrategy):
        self._strategy = strategy

    def sort(self, data: list) -> list:
        return self._strategy.sort(data)
```

### Observer Pattern

```python
class EventManager:
    def __init__(self):
        self._listeners: dict[str, list[callable]] = {}

    def subscribe(self, event: str, callback: callable):
        if event not in self._listeners:
            self._listeners[event] = []
        self._listeners[event].append(callback)

    def unsubscribe(self, event: str, callback: callable):
        if event in self._listeners:
            self._listeners[event].remove(callback)

    def notify(self, event: str, data: dict):
        for callback in self._listeners.get(event, []):
            callback(data)

# Usage
events = EventManager()

def send_email(data):
    print(f"Sending email to {data['email']}")

def update_cache(data):
    print(f"Updating cache for user {data['user_id']}")

events.subscribe("user_registered", send_email)
events.subscribe("user_registered", update_cache)

events.notify("user_registered", {"email": "john@example.com", "user_id": 1})
```

---

## Logging Best Practices

```python
import logging
import json
from datetime import datetime

# Structured logging
class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
        }
        if hasattr(record, "request_id"):
            log_entry["request_id"] = record.request_id
        if record.exc_info:
            log_entry["exception"] = self.formatException(record.exc_info)
        return json.dumps(log_entry)

# Setup
logger = logging.getLogger("app")
handler = logging.StreamHandler()
handler.setFormatter(JSONFormatter())
logger.addHandler(handler)
logger.setLevel(logging.INFO)

# Usage
logger.info("User created", extra={"user_id": 123})
logger.error("Database connection failed", exc_info=True)
```

### Logging Do's and Don'ts

```python
# Do: Use appropriate levels
logger.debug("Query executed: %s", query)        # Detailed debugging
logger.info("User logged in: %s", user_id)       # General info
logger.warning("Rate limit approaching: %d", count)  # Warning
logger.error("Failed to send email: %s", error)  # Error
logger.critical("Database connection lost")       # Critical

# Don't: Log sensitive data
logger.info("Password: %s", password)  # NEVER
logger.debug("Credit card: %s", card)  # NEVER

# Do: Use structured data
logger.info("Order created", extra={
    "order_id": order.id,
    "user_id": order.user_id,
    "total": order.total
})
```

---

## Error Handling Patterns

```python
from fastapi import HTTPException, status

# Custom exceptions
class AppException(Exception):
    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code

class NotFoundException(AppException):
    def __init__(self, resource: str, id: str):
        super().__init__(
            f"{resource} with id {id} not found",
            status_code=status.HTTP_404_NOT_FOUND
        )

class ValidationException(AppException):
    def __init__(self, detail: str):
        super().__init__(
            detail,
            status_code=status.HTTP_400_BAD_REQUEST
        )

# Error handler
@app.exception_handler(AppException)
async def app_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.message}
    )

# Usage
@app.get("/users/{user_id}")
async def get_user(user_id: int):
    user = await user_repo.find_by_id(user_id)
    if not user:
        raise NotFoundException("User", user_id)
    return user
```

### Graceful Error Recovery

```python
import asyncio
from tenacity import retry, stop_after_attempt, wait_exponential

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=4, max=10)
)
async def call_external_api():
    async with httpx.AsyncClient() as client:
        response = await client.get("https://api.example.com/data")
        response.raise_for_status()
        return response.json()
```

---

## Security Best Practices

```python
from passlib.context import CryptContext
from jose import jwt
import secrets

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

# JWT tokens
SECRET_KEY = secrets.token_urlsafe(32)
ALGORITHM = "HS256"

def create_access_token(data: dict) -> str:
    return jwt.encode(data, SECRET_KEY, algorithm=ALGORITHM)

# Input validation
from pydantic import BaseModel, EmailStr, validator

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    age: int

    @validator("password")
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        if not any(c.isupper() for c in v):
            raise ValueError("Password must contain uppercase letter")
        return v

# SQL injection prevention
# Bad
query = f"SELECT * FROM users WHERE id = {user_id}"

# Good
query = "SELECT * FROM users WHERE id = $1"
await session.execute(query, user_id)

# CORS
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://myapp.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Performance Optimization

```python
import asyncio
from functools import lru_cache

# Caching
@lru_cache(maxsize=128)
def expensive_computation(n: int) -> int:
    return sum(i * i for i in range(n))

# Async I/O
async def fetch_all_data():
    async with aiohttp.ClientSession() as session:
        tasks = [
            fetch_user(session, id)
            for id in user_ids
        ]
        return await asyncio.gather(*tasks)

# Connection pooling
from asyncpg import create_pool

pool = await create_pool(dsn, min_size=5, max_size=20)

# Lazy loading
class LazyProperty:
    def __init__(self, func):
        self.func = func
    def __get__(self, obj, cls):
        if obj is None:
            return self
        value = self.func(obj)
        setattr(obj, self.func.__name__, value)
        return value

# Batch operations
async def create_users_batch(users: list[UserCreate]):
    stmt = insert(User).values([u.dict() for u in users])
    await session.execute(stmt)
```

---

## Database Best Practices

```python
# Use async sessions properly
async def get_user(user_id: int):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(User).where(User.id == user_id)
        )
        return result.scalar_one_or_none()

# Use transactions
async def transfer_funds(from_id: int, to_id: int, amount: float):
    async with AsyncSessionLocal() as session:
        async with session.begin():
            from_user = await session.get(User, from_id)
            to_user = await session.get(User, to_id)
            from_user.balance -= amount
            to_user.balance += amount

# Indexing
# Add indexes for frequently queried columns
# CREATE INDEX idx_users_email ON users(email);
# CREATE INDEX idx_orders_user_date ON orders(user_id, created_at);

# Pagination
async def get_users_paginated(skip: int = 0, limit: int = 20):
    result = await session.execute(
        select(User)
        .offset(skip)
        .limit(limit)
        .order_by(User.created_at.desc())
    )
    return result.scalars().all()
```

---

## API Best Practices

```python
from fastapi import FastAPI, Query
from fastapi.responses import JSONResponse

app = FastAPI()

# Consistent response format
@app.get("/users/{user_id}")
async def get_user(user_id: int):
    user = await user_repo.find_by_id(user_id)
    if not user:
        return JSONResponse(
            status_code=404,
            content={"error": "User not found"}
        )
    return {"data": user.dict()}

# Pagination
@app.get("/users")
async def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: str = Query(None, max_length=100)
):
    users = await user_repo.find_all(skip=skip, limit=limit, search=search)
    return {
        "data": users,
        "pagination": {
            "skip": skip,
            "limit": limit,
            "total": await user_repo.count()
        }
    }

# Versioning
@app.get("/api/v1/users")
async def get_users_v1():
    ...

@app.get("/api/v2/users")
async def get_users_v2():
    ...
```

---

## Code Review Checklist

### Functionality
- [ ] Code does what it's supposed to do
- [ ] Edge cases are handled
- [ ] Error handling is appropriate
- [ ] No security vulnerabilities

### Code Quality
- [ ] Follows naming conventions
- [ ] Functions are focused and concise
- [ ] No code duplication (DRY)
- [ ] Comments explain why, not what
- [ ] Type hints are present

### Performance
- [ ] No unnecessary database queries
- [ ] Proper indexing for queries
- [ ] Caching where appropriate
- [ ] No memory leaks

### Testing
- [ ] Tests are included
- [ ] Tests cover edge cases
- [ ] Tests are readable
- [ ] All tests pass

### Documentation
- [ ] API endpoints documented
- [ ] Complex logic explained
- [ ] README updated if needed
- [ ] Changelog updated

---

## Congratulations!

**You've completed the roadmap.** You now have comprehensive knowledge of:

- Python fundamentals and advanced features
- FastAPI web framework
- Database design and ORM
- Caching with Redis
- Authentication and security
- Testing and deployment
- System design and architecture
- Production best practices

**Next Steps:**
1. Build the projects in the Projects section
2. Practice interview questions
3. Contribute to open source
4. Stay updated with Python ecosystem

---

[Back to Index](../README.md)
