# Dependency Injection

> Manage dependencies cleanly in FastAPI

**Level:** Advanced | **Time:** 3h

[Back to Index](../README.md) | [Previous: Pydantic](./03-pydantic-schemas.md)

---

## Table of Contents

1. [What is Dependency Injection](#1-what-is-dependency-injection)
2. [Dependencies Function](#2-dependencies-function)
3. [Class Dependencies](#3-class-dependencies)
4. [Nested Dependencies](#4-nested-dependencies)
5. [Yield Dependencies](#5-yield-dependencies)
6. [Built-in Dependencies](#6-built-in-dependencies)
7. [Dependency Overrides](#7-dependency-overrides)
8. [Real Backend Use Cases](#8-real-backend-use-cases)
9. [Exercises](#9-exercises)

---

## 1. What is Dependency Injection

Dependency Injection (DI) is a design pattern where an object receives its dependencies from outside rather than creating them internally. Instead of a function creating its own database connection, the connection is passed to it.

### Why Use Dependency Injection

- **Testability**: Easy to mock dependencies during testing
- **Separation of concerns**: Business logic separate from infrastructure
- **Reusability**: Share logic across multiple endpoints
- **Configuration**: Easily swap implementations (dev vs production)
- **Code cleanup**: Reduce duplication of setup/teardown logic

### Without DI vs With DI

```python
# Without DI - tightly coupled
async def get_user(user_id: int):
    db = create_database_connection()  # Creates its own dependency
    user = db.query(User).filter(User.id == user_id).first()
    await db.close()  # Must handle cleanup
    return user


# With DI - loosely coupled
async def get_user(user_id: int, db: AsyncSession = Depends(get_db)):
    user = await db.query(User).filter(User.id == user_id).first()
    return user
```

### How FastAPI DI Works

1. FastAPI inspects function parameters
2. Finds parameters with `Depends()`
3. Calls the dependency function
4. Passes the result to the endpoint function
5. Handles cleanup if the dependency uses `yield`

---

## 2. Dependencies Function

### Basic Dependency

```python
from fastapi import Depends, FastAPI

app = FastAPI()


def simple_dependency():
    return {"message": "This is a dependency"}


@app.get("/items")
async def get_items(dep: dict = Depends(simple_dependency)):
    return dep
```

### Dependency with Parameters

```python
def get_user(user_id: int):
    return {"user_id": user_id, "name": f"User {user_id}"}


@app.get("/users/{user_id}")
async def read_user(user: dict = Depends(get_user)):
    return user
```

### Dependency with Return Type

```python
from pydantic import BaseModel


class User(BaseModel):
    id: int
    name: str
    email: str


def get_current_user(user_id: int = Query(...)) -> User:
    return User(id=user_id, name="John", email="john@example.com")


@app.get("/users/me")
async def read_current_user(user: User = Depends(get_current_user)):
    return user
```

### Multiple Dependencies

```python
def get_db():
    db = DatabaseSession()
    try:
        return db
    finally:
        db.close()


def get_current_user(db = Depends(get_db)):
    return db.query(User).first()


def get_settings():
    return Settings()


@app.get("/items")
async def get_items(
    user = Depends(get_current_user),
    settings = Depends(get_settings)
):
    return {"user": user, "settings": settings}
```

### Chained Dependencies

```python
def get_token(authorization: str = Header(...)):
    return authorization.split(" ")[1]


def get_user_from_token(token: str = Depends(get_token)):
    payload = decode_token(token)
    return db.query(User).filter(User.id == payload["sub"]).first()


@app.get("/profile")
async def get_profile(user = Depends(get_user_from_token)):
    return user
```

---

## 3. Class Dependencies

### Using Classes as Dependencies

```python
from fastapi import Depends


class QueryBuilder:
    def __init__(self, table: str, limit: int = 10, offset: int = 0):
        self.table = table
        self.limit = limit
        self.offset = offset
        self.filters = {}

    def filter(self, key: str, value):
        self.filters[key] = value
        return self

    def build(self):
        return {
            "table": self.table,
            "limit": self.limit,
            "offset": self.offset,
            "filters": self.filters
        }


@app.get("/items")
async def get_items(
    query: QueryBuilder = Depends(QueryBuilder)
):
    return query.build()
```

### Class with __call__

```python
from fastapi import Depends


class AuthValidator:
    def __init__(self, required_role: str):
        self.required_role = required_role

    def __call__(self, token: str = Header(...)):
        user = decode_token(token)
        if user["role"] != self.required_role:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user


admin_validator = AuthValidator(required_role="admin")
user_validator = AuthValidator(required_role="user")


@app.get("/admin/dashboard")
async def admin_dashboard(user = Depends(admin_validator)):
    return {"message": f"Welcome admin {user['name']}"}


@app.get("/user/profile")
async def user_profile(user = Depends(user_validator)):
    return {"message": f"Welcome {user['name']}"}
```

### Class with State

```python
class RateLimiter:
    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)

    def __call__(self, request: Request):
        client_ip = request.client.host
        now = time.time()

        self.requests[client_ip] = [
            req_time for req_time in self.requests[client_ip]
            if req_time > now - self.window_seconds
        ]

        if len(self.requests[client_ip]) >= self.max_requests:
            raise HTTPException(status_code=429, detail="Rate limit exceeded")

        self.requests[client_ip].append(now)


rate_limiter = RateLimiter(max_requests=60, window_seconds=60)


@app.get("/api/data")
async def get_data(request: Request):
    rate_limiter(request)
    return {"data": "value"}
```

---

## 4. Nested Dependencies

### Dependency Dependencies

```python
def get_db_connection():
    conn = DatabaseConnection()
    try:
        yield conn
    finally:
        conn.close()


def get_db_session(conn = Depends(get_db_connection)):
    session = conn.create_session()
    try:
        yield session
    finally:
        session.close()


def get_current_user(session = Depends(get_db_session)):
    user_id = get_user_id_from_request()
    return session.query(User).filter(User.id == user_id).first()


@app.get("/profile")
async def get_profile(user = Depends(get_current_user)):
    return user
```

### Shared Dependencies

```python
def get_settings():
    return Settings()


def get_db(settings: Settings = Depends(get_settings)):
    return create_database(settings.DATABASE_URL)


def get_redis(settings: Settings = Depends(get_settings)):
    return create_redis(settings.REDIS_URL)


@app.get("/items")
async def get_items(
    db = Depends(get_db),
    redis = Depends(get_redis)
):
    # settings dependency is called once and shared
    cached = await redis.get("items")
    if cached:
        return json.loads(cached)

    items = await db.fetch_all("SELECT * FROM items")
    await redis.set("items", json.dumps(items), ex=60)
    return items
```

### Dependency Graph

```python
# FastAPI resolves the dependency graph automatically

def get_config():        # No dependencies
    return Config()

def get_db(config):      # Depends on get_config
    return Database(config.DB_URL)

def get_user_repo(db):   # Depends on get_db
    return UserRepository(db)

def get_auth_service(user_repo):  # Depends on get_user_repo
    return AuthService(user_repo)

@app.post("/login")
async def login(
    service: AuthService = Depends(get_auth_service)
):
    return service.authenticate()
```

---

## 5. Yield Dependencies

### Basic Yield Dependency

```python
from fastapi import Depends


async def get_db():
    db = DatabaseSession()
    try:
        yield db  # This is served to the endpoint
    finally:
        await db.close()  # This runs after the response


@app.get("/items")
async def get_items(db = Depends(get_db)):
    items = await db.fetch_all("SELECT * FROM items")
    return items
```

### Yield with Setup and Cleanup

```python
from fastapi import Depends
import time


def get_timer():
    start = time.time()
    yield start  # Value sent to endpoint
    elapsed = time.time() - start
    print(f"Request took {elapsed:.4f} seconds")  # Cleanup


@app.get("/slow-endpoint")
async def slow_endpoint(timer: float = Depends(get_timer)):
    # Simulate slow operation
    await asyncio.sleep(2)
    return {"message": f"Started at {timer}"}
```

### Yield with Resources

```python
async def get_file_storage():
    storage = FileStorage()
    await storage.connect()
    try:
        yield storage
    finally:
        await storage.disconnect()


async def get_email_service():
    smtp = SMTPConnection()
    await smtp.connect()
    try:
        yield SMTPService(smtp)
    finally:
        await smtp.quit()


async def get_background_jobs():
    worker = BackgroundWorker()
    await worker.start()
    try:
        yield worker
    finally:
        await worker.stop()
```

### Multiple Yield Dependencies

```python
async def get_db():
    db = AsyncSession()
    try:
        yield db
    finally:
        await db.close()


async def get_current_user(db = Depends(get_db)):
    user = await get_user_from_token()
    try:
        yield user
    finally:
        # Cleanup for user if needed
        pass


@app.get("/items")
async def get_items(
    db = Depends(get_db),
    user = Depends(get_current_user)
):
    items = await db.query(Item).filter(Item.owner_id == user.id).all()
    return items
```

---

## 6. Built-in Dependencies

### Request Object

```python
from fastapi import Request


@app.get("/items")
async def get_items(request: Request):
    return {
        "method": request.method,
        "url": str(request.url),
        "headers": dict(request.headers),
        "query_params": dict(request.query_params),
        "path_params": request.path_params,
        "client_host": request.client.host,
        "client_port": request.client.port
    }
```

### Response Object

```python
from fastapi import Response


@app.get("/items")
async def get_items(response: Response):
    response.headers["X-Custom-Header"] = "value"
    response.headers["Cache-Control"] = "max-age=3600"
    return {"items": []}
```

### Query Parameter Dependencies

```python
from fastapi import Query


def pagination_params(
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(10, ge=1, le=100, description="Items per page")
):
    return {"page": page, "per_page": per_page, "offset": (page - 1) * per_page}


@app.get("/items")
async def get_items(pagination: dict = Depends(pagination_params)):
    return {
        "items": get_items_from_db(**pagination),
        "page": pagination["page"],
        "per_page": pagination["per_page"]
    }
```

### Path Parameter Dependencies

```python
from fastapi import Path


def validate_item_id(
    item_id: int = Path(..., gt=0, description="The item ID")
):
    return item_id


@app.get("/items/{item_id}")
async def get_item(item_id: int = Depends(validate_item_id)):
    return {"item_id": item_id}
```

### Header Dependencies

```python
from fastapi import Header
from typing import Optional


def api_key_header(
    x_api_key: Optional[str] = Header(None, description="API key")
):
    if not x_api_key:
        raise HTTPException(status_code=401, detail="API key required")
    if x_api_key != "valid-api-key":
        raise HTTPException(status_code=403, detail="Invalid API key")
    return x_api_key


@app.get("/protected")
async def protected_endpoint(api_key: str = Depends(api_key_header)):
    return {"message": "Access granted"}
```

### Cookie Dependencies

```python
from fastapi import Cookie
from typing import Optional


def session_cookie(
    session_id: Optional[str] = Cookie(None)
):
    if not session_id:
        raise HTTPException(status_code=401, detail="Session required")
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    return session


@app.get("/dashboard")
async def dashboard(session = Depends(session_cookie)):
    return {"user": session.user_id}
```

---

## 7. Dependency Overrides

### Basic Override

```python
from fastapi import FastAPI, Depends

app = FastAPI()


def get_db():
    return ProductionDatabase()


@app.get("/items")
async def get_items(db = Depends(get_db)):
    return db.query("SELECT * FROM items")


# Override for testing
def get_test_db():
    return TestDatabase()


app.dependency_overrides[get_db] = get_test_db


# Now get_items uses TestDatabase
```

### Override with Parameters

```python
def get_db(environment: str = "production"):
    if environment == "production":
        return ProductionDatabase()
    elif environment == "testing":
        return TestDatabase()
    else:
        return DevelopmentDatabase()


@app.get("/items")
async def get_items(db = Depends(get_db)):
    return db.query("SELECT * FROM items")


# Override for tests
def override_get_db():
    return TestDatabase()


app.dependency_overrides[get_db] = override_get_db
```

### Override with Dependencies

```python
def get_current_user():
    # Real implementation
    return get_user_from_token()


def get_test_user():
    # Test implementation
    return {"id": 1, "name": "Test User"}


@app.get("/profile")
async def profile(user = Depends(get_current_user)):
    return user


# In tests
app.dependency_overrides[get_current_user] = get_test_user
```

### Clear Overrides

```python
# Clear specific override
del app.dependency_overrides[get_db]

# Clear all overrides
app.dependency_overrides.clear()
```

### Override in Test Fixtures

```python
import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client():
    def override_get_db():
        return TestDatabase()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def test_get_items(client):
    response = client.get("/items")
    assert response.status_code == 200
```

---

## 8. Real Backend Use Cases

### Database Session

```python
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession


DATABASE_URL = "postgresql+asyncpg://user:pass@localhost/dbname"

engine = create_async_engine(DATABASE_URL, echo=True)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def get_db():
    async with async_session() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


@app.get("/users")
async def get_users(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User))
    return result.scalars().all()
```

### Authentication

```python
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
SECRET_KEY = "your-secret-key"
ALGORITHM = "HS256"


async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = await get_user_by_id(user_id)
    if user is None:
        raise credentials_exception
    return user


async def get_current_active_user(current_user = Depends(get_current_user)):
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user


@app.get("/users/me")
async def read_users_me(current_user = Depends(get_current_active_user)):
    return current_user
```

### Permission Checking

```python
from enum import Enum


class Permission(str, Enum):
    READ = "read"
    WRITE = "write"
    DELETE = "delete"
    ADMIN = "admin"


def require_permission(permission: Permission):
    async def permission_checker(current_user = Depends(get_current_user)):
        if permission not in current_user.permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission {permission.value} required"
            )
        return current_user
    return permission_checker


@app.get("/admin/users")
async def admin_list_users(
    user = Depends(require_permission(Permission.ADMIN))
):
    return await get_all_users()


@app.post("/items")
async def create_item(
    item: CreateItemRequest,
    user = Depends(require_permission(Permission.WRITE))
):
    return await create_item_in_db(item, user.id)
```

### Rate Limiting

```python
import time
from collections import defaultdict


class RateLimiter:
    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)

    def __call__(self, request: Request):
        client_ip = request.client.host
        now = time.time()

        self.requests[client_ip] = [
            req_time for req_time in self.requests[client_ip]
            if req_time > now - self.window_seconds
        ]

        if len(self.requests[client_ip]) >= self.max_requests:
            raise HTTPException(
                status_code=429,
                detail="Rate limit exceeded",
                headers={
                    "Retry-After": str(self.window_seconds),
                    "X-RateLimit-Limit": str(self.max_requests),
                    "X-RateLimit-Remaining": "0"
                }
            )

        self.requests[client_ip].append(now)


rate_limiter = RateLimiter(max_requests=100, window_seconds=60)


@app.get("/api/data")
async def get_data(request: Request):
    rate_limiter(request)
    return {"data": "value"}
```

### Caching

```python
import json
from typing import Optional


class CacheService:
    def __init__(self, redis_client):
        self.redis = redis_client

    async def get(self, key: str) -> Optional[dict]:
        data = await self.redis.get(key)
        if data:
            return json.loads(data)
        return None

    async def set(self, key: str, value: dict, expire: int = 300):
        await self.redis.set(key, json.dumps(value), ex=expire)

    async def delete(self, key: str):
        await self.redis.delete(key)


async def get_cache():
    redis = await get_redis_connection()
    return CacheService(redis)


@app.get("/products/{product_id}")
async def get_product(
    product_id: int,
    cache: CacheService = Depends(get_cache)
):
    cache_key = f"product:{product_id}"
    cached = await cache.get(cache_key)
    if cached:
        return cached

    product = await db.query(Product).filter(Product.id == product_id).first()
    await cache.set(cache_key, product.to_dict())
    return product
```

### Background Tasks

```python
from fastapi import BackgroundTasks


def send_welcome_email(email: str, name: str):
    # Send email logic
    pass


def send_notification(user_id: int, message: str):
    # Notification logic
    pass


class NotificationService:
    def __init__(self, background_tasks: BackgroundTasks):
        self.background_tasks = background_tasks

    def send_welcome(self, email: str, name: str):
        self.background_tasks.add_task(send_welcome_email, email, name)

    def send_notification(self, user_id: int, message: str):
        self.background_tasks.add_task(send_notification, user_id, message)


async def get_notification_service(background_tasks: BackgroundTasks):
    return NotificationService(background_tasks)


@app.post("/users")
async def create_user(
    user: CreateUserRequest,
    notifications: NotificationService = Depends(get_notification_service)
):
    new_user = await create_user_in_db(user)
    notifications.send_welcome(user.email, user.name)
    return new_user
```

### Logging

```python
import logging
import uuid
from fastapi import Request


logger = logging.getLogger(__name__)


def get_request_id():
    return str(uuid.uuid4())


async def add_request_id(request: Request, call_next):
    request_id = get_request_id()
    request.state.request_id = request_id
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response


def log_request(
    request: Request,
    request_id: str = ""
):
    logger.info(
        f"Request: {request.method} {request.url.path}",
        extra={
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "client_ip": request.client.host
        }
    )
    return {"request_id": request_id}


@app.get("/items")
async def get_items(
    log: dict = Depends(log_request)
):
    logger.info("Fetching items", extra={"request_id": log["request_id"]})
    return {"items": []}
```

---

## 9. Exercises

### Exercise 1: Database Dependency

Create a database dependency system that:
- Provides async database sessions
- Handles commit/rollback automatically
- Supports nested transactions
- Includes connection pool management
- Provides database health check

### Exercise 2: Authentication System

Build an authentication dependency chain:
- `get_token`: Extract token from header
- `get_payload`: Decode and validate JWT
- `get_current_user`: Fetch user from database
- `get_current_active_user`: Check if user is active
- `require_role(role)`: Check user role
- `require_permission(perm)`: Check specific permission

### Exercise 3: Rate Limiting

Implement a rate limiting dependency:
- Per-user rate limiting
- Different limits for different endpoints
- Custom rate limit headers
- Rate limit bypass for admin users
- Rate limit override per user tier

### Exercise 4: Caching Layer

Build a caching dependency system:
- Redis-based caching
- Cache key generation from request
- Cache invalidation patterns
- TTL-based expiration
- Cache warming on startup

### Exercise 5: Dependency Overrides in Testing

Write tests using dependency overrides:
- Mock database dependency
- Mock authentication dependency
- Mock external service dependencies
- Test with different user roles
- Verify dependencies are properly overridden

---

## Summary

In this lesson you learned:

- Dependency Injection provides loose coupling between components
- `Depends()` marks function parameters as dependencies
- Dependencies can be functions or classes with `__call__`
- Yield dependencies provide automatic setup/teardown
- Nested dependencies create dependency chains that FastAPI resolves automatically
- Built-in dependencies include Request, Response, Query, Path, Header, Cookie
- Dependency overrides enable testing with mock dependencies
- Real use cases: database sessions, authentication, permissions, rate limiting, caching, logging

**Next:** [Database Integration](./05-database-integration.md) → SQLAlchemy async with FastAPI

---

*Last updated: June 2026*
